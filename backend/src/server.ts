import "dotenv/config";
import cors from "cors";
import express from "express";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "./prisma";
import { createHash, randomUUID } from "node:crypto";
import rateLimit from "express-rate-limit";

const app = express();
app.set("trust proxy", 1);
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Çok fazla giriş denemesi yaptınız. Lütfen 15 dakika sonra tekrar deneyin.",
  },
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Çok fazla kayıt denemesi yaptınız. Lütfen 15 dakika sonra tekrar deneyin.",
  },
});
const PORT = Number(process.env.PORT) || 4000;

const AUTH_SECRET = process.env.AUTH_SECRET;

if (!AUTH_SECRET) {
  throw new Error("AUTH_SECRET backend .env dosyasında tanımlanmalıdır.");
}

const allowedOrigins = [
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter((origin): origin is string => Boolean(origin));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use((req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  if (!origin || !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      message: "Bu isteğin kaynağına izin verilmiyor.",
    });
  }

  next();
});

const COOKIE_NAME = "shopsphere-token";

type AuthTokenPayload = {
  userId: number;
};

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

function authenticateUser(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  try {
    const token = req.cookies[COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        message: "Bu işlem için giriş yapmalısınız.",
      });
    }

    const decoded = jwt.verify(token, AUTH_SECRET!) as AuthTokenPayload;

    req.userId = decoded.userId;

    next();
  } catch {
    return res.status(401).json({
      message: "Oturum geçersiz veya süresi dolmuş.",
    });
  }
}

async function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Giriş yapmalısınız.",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: req.userId,
      },
      select: {
        role: true,
      },
    });

    if (!user || user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Bu işlem için admin yetkisi gerekiyor.",
      });
    }

    next();
  } catch (error) {
    console.error("Admin yetki kontrolü hatası:", error);

    return res.status(500).json({
      message: "Yetki kontrolü sırasında bir hata oluştu.",
    });
  }
}

function createToken(userId: number) {
  return jwt.sign({ userId }, AUTH_SECRET!, { expiresIn: "7d" });
}

function setAuthCookie(res: express.Response, token: string) {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

// Sağlık kontrolü
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "ShopSphere backend is running!",
  });
});

// Ürünleri getir
app.get("/api/products", async (_req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: true,
        subcategory: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json(products);
  } catch (error) {
    console.error("Ürünler getirilirken hata oluştu:", error);

    res.status(500).json({
      message: "Ürünler getirilirken bir hata oluştu.",
    });
  }
});

// Kullanıcı kaydı
app.post("/api/auth/register", registerLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Lütfen tüm alanları doğru şekilde doldurun.",
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({
        message: "Lütfen tüm alanları doldurun.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Şifreniz en az 8 karakter olmalıdır.",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Bu e-posta adresi zaten kayıtlı.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: trimmedName,
        email: normalizedEmail,
        passwordHash,
      },
    });

    const token = createToken(user.id);
    setAuthCookie(res, token);

    return res.status(201).json({
      message: "Hesabınız başarıyla oluşturuldu.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Kayıt sırasında hata:", error);

    return res.status(500).json({
      message: "Kayıt sırasında bir hata oluştu.",
    });
  }
});

// Kullanıcı girişi
app.post("/api/auth/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "E-posta adresinizi ve şifrenizi girin.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "E-posta adresi veya şifre hatalı.",
      });
    }

    const passwordIsValid = await bcrypt.compare(password, user.passwordHash);

    if (!passwordIsValid) {
      return res.status(401).json({
        message: "E-posta adresi veya şifre hatalı.",
      });
    }

    const token = createToken(user.id);
    setAuthCookie(res, token);

    return res.status(200).json({
      message: "Giriş başarılı.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Giriş sırasında hata:", error);

    return res.status(500).json({
      message: "Giriş sırasında bir hata oluştu.",
    });
  }
});

/* Kişisel bilgileri getir */
app.get("/api/auth/profile", authenticateUser, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        birthDate: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "Kullanıcı bulunamadı.",
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error("Profil getirme hatası:", error);

    return res.status(500).json({
      message: "Profil bilgileri alınamadı.",
    });
  }
});

/* Kişisel bilgileri güncelle */
app.patch("/api/auth/profile", authenticateUser, async (req, res) => {
  try {
    const { name, email, phone, birthDate } = req.body;

    if (typeof name !== "string" || typeof email !== "string") {
      return res.status(400).json({
        message: "Ad ve e-posta alanları zorunludur.",
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail) {
      return res.status(400).json({
        message: "Ad ve e-posta alanları boş bırakılamaz.",
      });
    }

    if (trimmedName.length > 100 || normalizedEmail.length > 254) {
      return res.status(400).json({
        message: "Girilen bilgiler izin verilen uzunluğu aşıyor.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Geçerli bir e-posta adresi girin.",
      });
    }

    if (phone !== undefined && phone !== null && typeof phone !== "string") {
      return res.status(400).json({
        message: "Telefon numarası geçersiz.",
      });
    }

    let parsedBirthDate: Date | null = null;

    if (birthDate) {
      if (typeof birthDate !== "string") {
        return res.status(400).json({
          message: "Doğum tarihi geçersiz.",
        });
      }

      parsedBirthDate = new Date(birthDate);

      if (Number.isNaN(parsedBirthDate.getTime())) {
        return res.status(400).json({
          message: "Geçerli bir doğum tarihi girin.",
        });
      }

      if (parsedBirthDate > new Date()) {
        return res.status(400).json({
          message: "Doğum tarihi gelecekte olamaz.",
        });
      }
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        NOT: {
          id: req.userId,
        },
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message:
          "Bu e-posta adresi başka bir kullanıcı tarafından kullanılıyor.",
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.userId },
      data: {
        name: trimmedName,
        email: normalizedEmail,
        phone: phone?.trim() || null,
        birthDate: parsedBirthDate,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        birthDate: true,
        role: true,
      },
    });

    return res.status(200).json({
      message: "Profil bilgileriniz başarıyla güncellendi.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profil güncelleme hatası:", error);

    return res.status(500).json({
      message: "Profil güncellenirken bir hata oluştu.",
    });
  }
});

// Oturum kontrolü
app.get("/api/auth/me", async (req, res) => {
  try {
    const token = req.cookies[COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        message: "Oturum açılmamış.",
      });
    }

    const decoded = jwt.verify(token, AUTH_SECRET!) as AuthTokenPayload;

    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Kullanıcı bulunamadı.",
      });
    }

    return res.status(200).json({ user });
  } catch {
    return res.status(401).json({
      message: "Oturum geçersiz veya süresi dolmuş.",
    });
  }
});

// Çıkış yap
app.post("/api/auth/logout", (_req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });

  res.status(200).json({
    message: "Başarıyla çıkış yapıldı.",
  });
});

/* -------------------- SIZE PREFERENCES API -------------------- */

// Kullanıcının beden tercihlerini getir
app.get("/api/auth/sizes", authenticateUser, async (req, res) => {
  try {
    const sizes = await prisma.userSizePreference.findUnique({
      where: {
        userId: req.userId!,
      },
      select: {
        topSize: true,
        bottomSize: true,
        shoeSize: true,
      },
    });

    return res.status(200).json({
      sizes: sizes ?? {
        topSize: null,
        bottomSize: null,
        shoeSize: null,
      },
    });
  } catch (error) {
    console.error("Beden tercihleri getirilirken hata:", error);

    return res.status(500).json({
      message: "Beden tercihleri alınamadı.",
    });
  }
});

// Kullanıcının beden tercihlerini kaydet veya güncelle
app.put("/api/auth/sizes", authenticateUser, async (req, res) => {
  try {
    const { topSize, bottomSize, shoeSize } = req.body;

    const allowedSizes = ["XS", "S", "M", "L", "XL", "XXL"];

    if (
      topSize !== null &&
      topSize !== undefined &&
      !allowedSizes.includes(topSize)
    ) {
      return res.status(400).json({
        message: "Üst beden tercihi geçersiz.",
      });
    }

    if (
      bottomSize !== null &&
      bottomSize !== undefined &&
      !allowedSizes.includes(bottomSize)
    ) {
      return res.status(400).json({
        message: "Alt beden tercihi geçersiz.",
      });
    }

    if (
      shoeSize !== null &&
      shoeSize !== undefined &&
      (!Number.isInteger(shoeSize) || shoeSize < 35 || shoeSize > 50)
    ) {
      return res.status(400).json({
        message: "Ayakkabı numarası 35 ile 50 arasında olmalıdır.",
      });
    }

    const sizes = await prisma.userSizePreference.upsert({
      where: {
        userId: req.userId!,
      },
      create: {
        userId: req.userId!,
        topSize: topSize ?? null,
        bottomSize: bottomSize ?? null,
        shoeSize: shoeSize ?? null,
      },
      update: {
        topSize: topSize ?? null,
        bottomSize: bottomSize ?? null,
        shoeSize: shoeSize ?? null,
      },
    });

    return res.status(200).json({
      message: "Beden tercihleriniz başarıyla kaydedildi.",
      sizes: {
        topSize: sizes.topSize,
        bottomSize: sizes.bottomSize,
        shoeSize: sizes.shoeSize,
      },
    });
  } catch (error) {
    console.error("Beden tercihleri kaydedilirken hata:", error);

    return res.status(500).json({
      message: "Beden tercihleri kaydedilemedi.",
    });
  }
});

/* -------------------- PASSWORD CHANGE API -------------------- */

// Kullanıcının şifresini güvenli şekilde değiştir
app.patch("/api/auth/password", authenticateUser, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string"
    ) {
      return res.status(400).json({
        message: "Lütfen mevcut ve yeni şifrenizi girin.",
      });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Şifre alanları boş bırakılamaz.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Yeni şifreniz en az 8 karakter olmalıdır.",
      });
    }

    if (newPassword.length > 128) {
      return res.status(400).json({
        message: "Yeni şifreniz en fazla 128 karakter olabilir.",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: req.userId!,
      },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "Kullanıcı bulunamadı.",
      });
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.passwordHash,
    );

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        message: "Mevcut şifreniz hatalı.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "Yeni şifreniz mevcut şifrenizden farklı olmalıdır.",
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    return res.status(200).json({
      message: "Şifreniz başarıyla değiştirildi.",
    });
  } catch (error) {
    console.error("Şifre değiştirme hatası:", error);

    return res.status(500).json({
      message: "Şifre değiştirilirken bir hata oluştu.",
    });
  }
});

/* -------------------- ADDRESS API -------------------- */

// Kullanıcının adreslerini getir
app.get("/api/addresses", authenticateUser, async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });

    res.json({ addresses });
  } catch (error) {
    console.error("Adresler getirilemedi:", error);
    res.status(500).json({ message: "Adresler getirilemedi." });
  }
});

// Yeni adres ekle
app.post("/api/addresses", authenticateUser, async (req, res) => {
  try {
    const {
      label,
      recipientName,
      phone,
      city,
      district,
      neighborhood,
      addressLine,
      postalCode,
      isDefault,
    } = req.body;

    if (
      !label?.trim() ||
      !recipientName?.trim() ||
      !phone?.trim() ||
      !city?.trim() ||
      !district?.trim() ||
      !addressLine?.trim()
    ) {
      return res.status(400).json({
        message: "Lütfen zorunlu adres alanlarını doldurun.",
      });
    }

    const addressCount = await prisma.address.count({
      where: { userId: req.userId },
    });

    const makeDefault = isDefault === true || addressCount === 0;

    const address = await prisma.$transaction(async (tx) => {
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId: req.userId },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          userId: req.userId!,
          label: label.trim(),
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          city: city.trim(),
          district: district.trim(),
          neighborhood: neighborhood?.trim() || null,
          addressLine: addressLine.trim(),
          postalCode: postalCode?.trim() || null,
          isDefault: makeDefault,
        },
      });
    });

    res.status(201).json({
      message: "Adres başarıyla eklendi.",
      address,
    });
  } catch (error) {
    console.error("Adres eklenemedi:", error);
    res.status(500).json({ message: "Adres eklenemedi." });
  }
});

// Adres güncelle
app.patch("/api/addresses/:id", authenticateUser, async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({ message: "Geçersiz adres ID." });
    }

    const existingAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.userId,
      },
    });

    if (!existingAddress) {
      return res.status(404).json({ message: "Adres bulunamadı." });
    }

    const {
      label,
      recipientName,
      phone,
      city,
      district,
      neighborhood,
      addressLine,
      postalCode,
      isDefault,
    } = req.body;

    if (
      !label?.trim() ||
      !recipientName?.trim() ||
      !phone?.trim() ||
      !city?.trim() ||
      !district?.trim() ||
      !addressLine?.trim()
    ) {
      return res.status(400).json({
        message: "Lütfen zorunlu adres alanlarını doldurun.",
      });
    }

    const address = await prisma.$transaction(async (tx) => {
      if (isDefault === true) {
        await tx.address.updateMany({
          where: { userId: req.userId },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id: addressId },
        data: {
          label: label.trim(),
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          city: city.trim(),
          district: district.trim(),
          neighborhood: neighborhood?.trim() || null,
          addressLine: addressLine.trim(),
          postalCode: postalCode?.trim() || null,
          ...(typeof isDefault === "boolean" && {
            isDefault,
          }),
        },
      });
    });

    res.json({
      message: "Adres başarıyla güncellendi.",
      address,
    });
  } catch (error) {
    console.error("Adres güncellenemedi:", error);
    res.status(500).json({ message: "Adres güncellenemedi." });
  }
});

// Adres sil
app.delete("/api/addresses/:id", authenticateUser, async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({ message: "Geçersiz adres ID." });
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.userId,
      },
    });

    if (!address) {
      return res.status(404).json({ message: "Adres bulunamadı." });
    }

    await prisma.$transaction(async (tx) => {
      await tx.address.delete({
        where: { id: addressId },
      });

      if (address.isDefault) {
        const nextAddress = await tx.address.findFirst({
          where: { userId: req.userId },
          orderBy: { createdAt: "desc" },
        });

        if (nextAddress) {
          await tx.address.update({
            where: { id: nextAddress.id },
            data: { isDefault: true },
          });
        }
      }
    });

    res.json({ message: "Adres başarıyla silindi." });
  } catch (error) {
    console.error("Adres silinemedi:", error);
    res.status(500).json({ message: "Adres silinemedi." });
  }
});

/* -------------------- FAVORITES API -------------------- */

// Kullanıcının favorilerini getir
app.get("/api/favorites", authenticateUser, async (req, res) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: {
        userId: req.userId!,
        product: {
          isActive: true,
        },
      },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      favorites,
    });
  } catch (error) {
    console.error("Favoriler getirilirken hata:", error);

    return res.status(500).json({
      message: "Favorileriniz alınamadı.",
    });
  }
});

// Ürünü favorilere ekle
app.post("/api/favorites/:productId", authenticateUser, async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Geçersiz ürün ID.",
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        isActive: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Ürün bulunamadı veya satışta değil.",
      });
    }

    const favorite = await prisma.favorite.upsert({
      where: {
        userId_productId: {
          userId: req.userId!,
          productId,
        },
      },
      create: {
        userId: req.userId!,
        productId,
      },
      update: {},
      include: {
        product: true,
      },
    });

    return res.status(200).json({
      message: "Ürün favorilerinize eklendi.",
      favorite,
    });
  } catch (error) {
    console.error("Favoriye ekleme hatası:", error);

    return res.status(500).json({
      message: "Ürün favorilere eklenirken bir hata oluştu.",
    });
  }
});

// Ürünü favorilerden çıkar
app.delete("/api/favorites/:productId", authenticateUser, async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Geçersiz ürün ID.",
      });
    }

    await prisma.favorite.deleteMany({
      where: {
        userId: req.userId!,
        productId,
      },
    });

    return res.status(200).json({
      message: "Ürün favorilerinizden çıkarıldı.",
    });
  } catch (error) {
    console.error("Favoriden çıkarma hatası:", error);

    return res.status(500).json({
      message: "Ürün favorilerden çıkarılırken bir hata oluştu.",
    });
  }
});

// Ürünün favorilerde olup olmadığını kontrol et
app.get(
  "/api/favorites/:productId/check",
  authenticateUser,
  async (req, res) => {
    try {
      const productId = Number(req.params.productId);

      if (!Number.isInteger(productId) || productId <= 0) {
        return res.status(400).json({
          message: "Geçersiz ürün ID.",
        });
      }

      const favorite = await prisma.favorite.findUnique({
        where: {
          userId_productId: {
            userId: req.userId!,
            productId,
          },
        },
      });

      return res.status(200).json({
        isFavorite: Boolean(favorite),
      });
    } catch (error) {
      console.error("Favori kontrolü hatası:", error);

      return res.status(500).json({
        message: "Favori durumu kontrol edilemedi.",
      });
    }
  },
);

/* -------------------- ORDERS API -------------------- */

// Kullanıcının sipariş geçmişini getir
app.get("/api/orders", authenticateUser, async (req, res) => {
  try {
    const [orders, settings] = await Promise.all([
      prisma.order.findMany({
        where: {
          userId: req.userId!,
        },
        include: {
          items: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.orderSettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      }),
    ]);

    const now = Date.now();

    const formattedOrders = orders.map((order) => {
      const cancellationDeadline =
        order.createdAt.getTime() +
        settings.cancellationWindowHours * 60 * 60 * 1000;

      const canCancel =
        settings.allowCancellation &&
        order.status === "PENDING" &&
        now <= cancellationDeadline;

      return {
        ...order,
        canCancel,
      };
    });

    return res.status(200).json({
      orders: formattedOrders,
      cancellationPolicy: {
        enabled: settings.allowCancellation,
        windowHours: settings.cancellationWindowHours,
      },
    });
  } catch (error) {
    console.error("Siparişler getirilirken hata:", error);

    return res.status(500).json({
      message: "Sipariş geçmişiniz alınamadı.",
    });
  }
});
/* -------------------- CUSTOMER ORDER CANCELLATION API -------------------- */

// Müşteri kendi siparişini iptal edebilir
app.patch("/api/orders/:id/cancel", authenticateUser, async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Geçersiz sipariş numarası.",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Siparişin bu kullanıcıya ait olduğunu kontrol et
      const order = await tx.order.findFirst({
        where: {
          id: orderId,
          userId: req.userId!,
        },
        include: {
          items: true,
        },
      });

      if (!order) {
        return {
          error: "NOT_FOUND",
        };
      }

      // Güncel sipariş iptal ayarlarını getir
      const settings = await tx.orderSettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      });

      if (!settings.allowCancellation) {
        return {
          error: "CANCELLATION_DISABLED",
        };
      }

      // Yalnızca bekleyen siparişler iptal edilebilir
      if (order.status !== "PENDING") {
        return {
          error: "INVALID_STATUS",
        };
      }

      // İptal süresi kontrolü
      const cancellationDeadline =
        order.createdAt.getTime() +
        settings.cancellationWindowHours * 60 * 60 * 1000;

      if (Date.now() > cancellationDeadline) {
        return {
          error: "CANCELLATION_EXPIRED",
        };
      }

      // Siparişi yalnızca bir kez iptal et
      const cancellation = await tx.order.updateMany({
        where: {
          id: orderId,
          userId: req.userId!,
          status: "PENDING",
          createdAt: {
            gte: new Date(
              Date.now() - settings.cancellationWindowHours * 60 * 60 * 1000,
            ),
          },
        },
        data: {
          status: "CANCELLED",
        },
      });

      if (cancellation.count !== 1) {
        return {
          error: "CANCELLATION_CONFLICT",
        };
      }

      // İptal edilen siparişin ürün stoklarını geri yükle
      for (const item of order.items) {
        if (item.productId === null) {
          continue;
        }

        const stockResult = await tx.product.updateMany({
          where: {
            id: item.productId,
          },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });

        if (stockResult.count !== 1) {
          throw new Error(
            `Ürün stoğu güncellenemedi. Ürün ID: ${item.productId}`,
          );
        }
      }

      const updatedOrder = await tx.order.findUnique({
        where: {
          id: orderId,
        },
        include: {
          items: true,
        },
      });

      return {
        order: updatedOrder,
      };
    });

    if ("error" in result) {
      switch (result.error) {
        case "NOT_FOUND":
          return res.status(404).json({
            message: "Sipariş bulunamadı.",
          });

        case "CANCELLATION_DISABLED":
          return res.status(403).json({
            message: "Sipariş iptali şu anda mağaza tarafından kapatılmış.",
          });

        case "INVALID_STATUS":
          return res.status(400).json({
            message: "Bu sipariş artık iptal edilemez.",
          });

        case "CANCELLATION_EXPIRED":
          return res.status(400).json({
            message: "Sipariş iptal süresi dolmuş.",
          });

        case "CANCELLATION_CONFLICT":
          return res.status(409).json({
            message: "Sipariş durumu değişmiş. Lütfen tekrar kontrol edin.",
          });
      }
    }

    return res.status(200).json({
      message: "Siparişiniz başarıyla iptal edildi. Ürün stokları güncellendi.",
      order: result.order,
    });
  } catch (error) {
    console.error("Müşteri sipariş iptal hatası:", error);

    return res.status(500).json({
      message: "Sipariş iptal edilirken bir hata oluştu.",
    });
  }
});
function isValidProductOption(
  option: string,
  product: {
    colors: string[];
    sizes: string[];
    shoeSizes: number[];
  },
): boolean {
  const hasColors = product.colors.length > 0;
  const hasSizes = product.sizes.length > 0;
  const hasShoeSizes = product.shoeSizes.length > 0;

  // Hiçbir seçenek gerektirmeyen ürün
  if (!hasColors && !hasSizes && !hasShoeSizes) {
    return option === "Standart";
  }

  // Seçenek gerektiren ürünlerde Standart kabul edilmez
  if (!option || option === "Standart") {
    return false;
  }

  const selectedOptions = option.split(" / ");
  const expectedOptions: string[][] = [];

  // Modalın oluşturduğu sırayla kontrol et
  if (hasColors) {
    expectedOptions.push(product.colors);
  }

  if (hasSizes) {
    expectedOptions.push(product.sizes);
  }

  if (hasShoeSizes) {
    expectedOptions.push(product.shoeSizes.map(String));
  }

  if (selectedOptions.length !== expectedOptions.length) {
    return false;
  }

  return selectedOptions.every((selected, index) =>
    expectedOptions[index].includes(selected),
  );
}
// Yeni sipariş oluştur
app.post("/api/orders", authenticateUser, async (req, res) => {
  let idempotencyKey: string | undefined;
  let idempotencyHash: string | undefined;

  try {
    const { addressId, items } = req.body;

    if (
      !Number.isInteger(addressId) ||
      addressId <= 0 ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return res.status(400).json({
        message: "Geçerli bir teslimat adresi ve ürün listesi gönderin.",
      });
    }

    // Sepet verilerini doğrula
    for (const item of items) {
      if (
        !item ||
        typeof item !== "object" ||
        !Number.isInteger(item.productId) ||
        item.productId <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > 100 ||
        typeof item.option !== "string" ||
        item.option.length > 200
      ) {
        return res.status(400).json({
          message: "Sipariş ürünlerinden biri geçersiz.",
        });
      }
    }

    // Adresin bu kullanıcıya ait olduğunu doğrula
    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.userId!,
      },
    });

    if (!address) {
      return res.status(404).json({
        message: "Teslimat adresi bulunamadı.",
      });
    }

    // Idempotency anahtarını kontrol et
    idempotencyKey = req.get("Idempotency-Key");

    if (
      !idempotencyKey ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        idempotencyKey,
      )
    ) {
      return res.status(400).json({
        message: "Geçerli bir sipariş istek anahtarı gönderilmelidir.",
      });
    }

    // Adres ve sepet içeriğinin özetini oluştur
    const normalizedItems = items
      .map((item: { productId: number; option: string; quantity: number }) => ({
        productId: item.productId,
        option: item.option,
        quantity: item.quantity,
      }))
      .sort(
        (a, b) =>
          a.productId - b.productId ||
          a.option.localeCompare(b.option) ||
          a.quantity - b.quantity,
      );

    idempotencyHash = createHash("sha256")
      .update(
        JSON.stringify({
          addressId,
          items: normalizedItems,
        }),
      )
      .digest("hex");

    // Bu anahtarla daha önce sipariş oluşturulmuş mu?
    const existingOrder = await prisma.order.findFirst({
      where: {
        idempotencyKey,
        userId: req.userId!,
      },
      include: {
        items: true,
      },
    });

    if (existingOrder) {
      if (existingOrder.idempotencyHash !== idempotencyHash) {
        return res.status(409).json({
          message: "Bu sipariş anahtarı farklı bir sepet için kullanılmış.",
        });
      }

      return res.status(200).json({
        message: "Bu sipariş daha önce oluşturulmuş.",
        order: existingOrder,
      });
    }

    // Sipariş numarası
    const orderNumber = `SS-${randomUUID()}`;

    const order = await prisma.$transaction(async (tx) => {
      let subtotalInCents = 0;

      const orderItems = [];

      // Güncel sipariş ayarlarını getir
      const orderSettings = await tx.orderSettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      });

      for (const item of items) {
        const product = await tx.product.findFirst({
          where: {
            id: item.productId,
            isActive: true,
          },
        });

        if (!product) {
          throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
        }
        // Ürün seçeneklerini doğrula
        if (!isValidProductOption(item.option, product)) {
          throw new Error(`INVALID_PRODUCT_OPTION:${product.title}`);
        }

        // Stok kontrolü ve stok düşme işlemi
        const stockUpdate = await tx.product.updateMany({
          where: {
            id: product.id,
            isActive: true,
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new Error(`INSUFFICIENT_STOCK:${product.title}`);
        }

        // Fiyatı veritabanından al
        const unitPriceInCents = Math.round(Number(product.price) * 100);

        const lineTotalInCents = unitPriceInCents * item.quantity;

        subtotalInCents += lineTotalInCents;

        orderItems.push({
          productId: product.id,
          productTitle: product.title,
          productSlug: product.slug,
          selectedOption: item.option || "Standart",
          unitPrice: unitPriceInCents / 100,
          quantity: item.quantity,
          lineTotal: lineTotalInCents / 100,
        });
      }

      // Mağazanın güncel kargo ayarlarını getir
      const storeSettings = await tx.storeSettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      });

      // Kargo ücretini kuruş cinsinden hesapla
      const configuredShippingCost = Math.round(
        Number(storeSettings.shippingCost) * 100,
      );

      const freeShippingThreshold = Math.round(
        Number(storeSettings.freeShippingThreshold) * 100,
      );

      // Ücretsiz kargo koşulunu kontrol et
      const qualifiesForFreeShipping =
        storeSettings.freeShippingEnabled &&
        subtotalInCents >= freeShippingThreshold;

      const shippingCostInCents = qualifiesForFreeShipping
        ? 0
        : configuredShippingCost;

      const totalInCents = subtotalInCents + shippingCostInCents;

      return tx.order.create({
        data: {
          orderNumber,
          userId: req.userId!,
          idempotencyKey,
          idempotencyHash,
          subtotal: subtotalInCents / 100,
          shippingCost: shippingCostInCents / 100,
          total: totalInCents / 100,

          // Sipariş anındaki hazırlık süresini kaydet
          preparationTimeDays: orderSettings.preparationTimeDays,

          recipientName: address.recipientName,
          phone: address.phone,
          city: address.city,
          district: address.district,
          neighborhood: address.neighborhood,
          addressLine: address.addressLine,
          postalCode: address.postalCode,

          items: {
            create: orderItems,
          },
        },
        include: {
          items: true,
        },
      });
    });

    return res.status(201).json({
      message: "Siparişiniz başarıyla oluşturuldu.",
      order,
    });
  } catch (error) {
    const prismaError = error as { code?: string };

    if (prismaError.code === "P2002" && idempotencyKey && idempotencyHash) {
      const duplicateOrder = await prisma.order.findFirst({
        where: {
          idempotencyKey,
          userId: req.userId!,
        },
        include: {
          items: true,
        },
      });

      if (duplicateOrder) {
        if (duplicateOrder.idempotencyHash !== idempotencyHash) {
          return res.status(409).json({
            message: "Bu sipariş anahtarı farklı bir sepet için kullanılmış.",
          });
        }

        return res.status(200).json({
          message: "Bu sipariş daha önce oluşturulmuş.",
          order: duplicateOrder,
        });
      }
    }

    if (error instanceof Error) {
      if (error.message.startsWith("PRODUCT_NOT_FOUND:")) {
        return res.status(400).json({
          message: "Sepetinizde satışta olmayan bir ürün bulunuyor.",
        });
      }

      if (error.message.startsWith("INVALID_PRODUCT_OPTION:")) {
        return res.status(400).json({
          message:
            "Ürünlerden biri için geçersiz renk veya beden seçimi yapıldı.",
        });
      }

      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        return res.status(400).json({
          message: "Ürünlerden biri için yeterli stok bulunmuyor.",
        });
      }
    }

    console.error("Sipariş oluşturma hatası:", error);

    return res.status(500).json({
      message: "Sipariş oluşturulurken bir hata oluştu.",
    });
  }
});

/* -------------------- ADMIN API -------------------- */

/* -------------------- ADMIN SETTINGS API -------------------- */

// Mağaza ayarlarını getir
app.get(
  "/api/admin/settings",
  authenticateUser,
  requireAdmin,
  async (_req, res) => {
    try {
      const settings = await prisma.storeSettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      });

      return res.status(200).json({
        message: "Mağaza ayarları başarıyla getirildi.",
        settings,
      });
    } catch (error) {
      console.error("Mağaza ayarları getirme hatası:", error);

      return res.status(500).json({
        message: "Mağaza ayarları alınamadı.",
      });
    }
  },
);

// Mağaza ayarlarını güncelle
app.put(
  "/api/admin/settings",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const {
        storeName,
        storeDescription,
        contactEmail,
        contactPhone,
        shippingCost,
        freeShippingEnabled,
        freeShippingThreshold,
        logoUrl,
        instagramUrl,
        facebookUrl,
        tiktokUrl,
        carrierName,
        trackingUrlTemplate,
        estimatedDeliveryMinDays,
        estimatedDeliveryMaxDays,
      } = req.body;

      // Mağaza adı
      if (
        typeof storeName !== "string" ||
        !storeName.trim() ||
        storeName.trim().length > 100
      ) {
        return res.status(400).json({
          message: "Mağaza adı boş bırakılamaz ve 100 karakteri aşamaz.",
        });
      }

      // Mağaza açıklaması
      if (
        storeDescription !== null &&
        storeDescription !== undefined &&
        (typeof storeDescription !== "string" || storeDescription.length > 1000)
      ) {
        return res.status(400).json({
          message: "Mağaza açıklaması geçersiz.",
        });
      }

      // E-posta
      if (
        contactEmail !== null &&
        contactEmail !== undefined &&
        contactEmail !== "" &&
        (typeof contactEmail !== "string" ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()))
      ) {
        return res.status(400).json({
          message: "Geçerli bir e-posta adresi girin.",
        });
      }

      // Telefon
      if (
        contactPhone !== null &&
        contactPhone !== undefined &&
        typeof contactPhone !== "string"
      ) {
        return res.status(400).json({
          message: "Telefon numarası geçersiz.",
        });
      }

      // URL alanları
      const urlFields = [
        { value: logoUrl, label: "Logo URL" },
        { value: instagramUrl, label: "Instagram URL" },
        { value: facebookUrl, label: "Facebook URL" },
        { value: tiktokUrl, label: "TikTok URL" },
        { value: trackingUrlTemplate, label: "Kargo takip URL" },
      ];

      for (const field of urlFields) {
        if (
          field.value !== null &&
          field.value !== undefined &&
          field.value !== ""
        ) {
          if (typeof field.value !== "string") {
            return res.status(400).json({
              message: `${field.label} geçersiz.`,
            });
          }

          try {
            const parsedUrl = new URL(field.value.trim());

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
              throw new Error("Geçersiz URL protokolü");
            }
          } catch {
            return res.status(400).json({
              message: `${field.label} geçerli bir URL olmalıdır.`,
            });
          }
        }
      }

      // Kargo ücretleri
      const parsedShippingCost = Number(shippingCost);
      const parsedFreeShippingThreshold = Number(freeShippingThreshold);

      if (
        !Number.isFinite(parsedShippingCost) ||
        parsedShippingCost < 0 ||
        !Number.isFinite(parsedFreeShippingThreshold) ||
        parsedFreeShippingThreshold < 0
      ) {
        return res.status(400).json({
          message:
            "Kargo ücretleri geçerli ve sıfırdan büyük veya eşit olmalıdır.",
        });
      }

      if (typeof freeShippingEnabled !== "boolean") {
        return res.status(400).json({
          message: "Ücretsiz kargo ayarı geçersiz.",
        });
      }

      // Tahmini teslimat süreleri
      const parsedMinDays = Number(estimatedDeliveryMinDays);
      const parsedMaxDays = Number(estimatedDeliveryMaxDays);

      if (
        !Number.isInteger(parsedMinDays) ||
        parsedMinDays < 1 ||
        parsedMinDays > 90 ||
        !Number.isInteger(parsedMaxDays) ||
        parsedMaxDays < 1 ||
        parsedMaxDays > 90 ||
        parsedMinDays > parsedMaxDays
      ) {
        return res.status(400).json({
          message:
            "Tahmini teslimat süreleri 1-90 gün arasında olmalı ve minimum süre maksimum süreden büyük olmamalıdır.",
        });
      }

      // Kargo firması
      if (
        carrierName !== null &&
        carrierName !== undefined &&
        (typeof carrierName !== "string" || carrierName.length > 100)
      ) {
        return res.status(400).json({
          message: "Kargo firması bilgisi geçersiz.",
        });
      }

      const settingsData = {
        storeName: storeName.trim(),
        storeDescription: storeDescription?.trim() || null,
        contactEmail: contactEmail?.trim() || null,
        contactPhone: contactPhone?.trim() || null,
        shippingCost: parsedShippingCost,
        freeShippingEnabled,
        freeShippingThreshold: parsedFreeShippingThreshold,
        logoUrl: logoUrl?.trim() || null,
        instagramUrl: instagramUrl?.trim() || null,
        facebookUrl: facebookUrl?.trim() || null,
        tiktokUrl: tiktokUrl?.trim() || null,
        carrierName: carrierName?.trim() || null,
        trackingUrlTemplate: trackingUrlTemplate?.trim() || null,
        estimatedDeliveryMinDays: parsedMinDays,
        estimatedDeliveryMaxDays: parsedMaxDays,
      };

      const settings = await prisma.storeSettings.upsert({
        where: { id: 1 },
        create: {
          id: 1,
          ...settingsData,
        },
        update: settingsData,
      });

      return res.status(200).json({
        message: "Mağaza ayarları başarıyla kaydedildi.",
        settings,
      });
    } catch (error) {
      console.error("Mağaza ayarları güncelleme hatası:", error);

      return res.status(500).json({
        message: "Mağaza ayarları kaydedilemedi.",
      });
    }
  },
);

// Mağazanın herkese açık görünüm ayarları
app.get("/api/appearance-settings", async (_req, res) => {
  try {
    const settings = await prisma.appearanceSettings.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1 },
      select: {
        announcementEnabled: true,
        announcementText: true,
        maintenanceMode: true,
        homeHeroTitle: true,
        homeHeroDescription: true,
      },
    });

    res.json({ settings });
  } catch (error) {
    console.error("Görünüm ayarları alınamadı:", error);
    res.status(500).json({
      message: "Mağaza görünüm ayarları alınamadı.",
    });
  }
});

/* -------------------- ADMIN APPEARANCE SETTINGS API -------------------- */

// Görünüm ayarlarını getir
app.get(
  "/api/admin/appearance-settings",
  authenticateUser,
  requireAdmin,
  async (_req, res) => {
    try {
      const settings = await prisma.appearanceSettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      });

      return res.status(200).json({
        message: "Görünüm ayarları başarıyla getirildi.",
        settings,
      });
    } catch (error) {
      console.error("Görünüm ayarları getirme hatası:", error);

      return res.status(500).json({
        message: "Görünüm ayarları alınamadı.",
      });
    }
  },
);

// Görünüm ayarlarını güncelle
app.put(
  "/api/admin/appearance-settings",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const {
        announcementEnabled,
        announcementText,
        maintenanceMode,
        homeHeroTitle,
        homeHeroDescription,
      } = req.body;

      // Açma / kapatma alanlarını doğrula
      if (
        typeof announcementEnabled !== "boolean" ||
        typeof maintenanceMode !== "boolean"
      ) {
        return res.status(400).json({
          message: "Görünüm ayarları geçersiz.",
        });
      }

      // Duyuru metnini doğrula
      if (
        announcementText !== null &&
        announcementText !== undefined &&
        (typeof announcementText !== "string" || announcementText.length > 300)
      ) {
        return res.status(400).json({
          message: "Duyuru metni en fazla 300 karakter olabilir.",
        });
      }

      if (
        announcementEnabled &&
        (typeof announcementText !== "string" || !announcementText.trim())
      ) {
        return res.status(400).json({
          message: "Duyuru bandı açıkken bir duyuru metni girmelisiniz.",
        });
      }

      // Ana sayfa başlığını doğrula
      if (
        homeHeroTitle !== null &&
        homeHeroTitle !== undefined &&
        (typeof homeHeroTitle !== "string" || homeHeroTitle.length > 120)
      ) {
        return res.status(400).json({
          message: "Ana sayfa başlığı en fazla 120 karakter olabilir.",
        });
      }

      // Ana sayfa açıklamasını doğrula
      if (
        homeHeroDescription !== null &&
        homeHeroDescription !== undefined &&
        (typeof homeHeroDescription !== "string" ||
          homeHeroDescription.length > 600)
      ) {
        return res.status(400).json({
          message: "Ana sayfa açıklaması en fazla 600 karakter olabilir.",
        });
      }

      const settingsData = {
        announcementEnabled,
        announcementText: announcementText?.trim() || null,
        maintenanceMode,
        homeHeroTitle: homeHeroTitle?.trim() || null,
        homeHeroDescription: homeHeroDescription?.trim() || null,
      };

      const settings = await prisma.appearanceSettings.upsert({
        where: { id: 1 },
        create: {
          id: 1,
          ...settingsData,
        },
        update: settingsData,
      });

      return res.status(200).json({
        message: "Görünüm ayarları başarıyla kaydedildi.",
        settings,
      });
    } catch (error) {
      console.error("Görünüm ayarları güncelleme hatası:", error);

      return res.status(500).json({
        message: "Görünüm ayarları kaydedilemedi.",
      });
    }
  },
);

/* -------------------- ADMIN ORDER SETTINGS API -------------------- */

// Sipariş ayarlarını getir
app.get(
  "/api/admin/order-settings",
  authenticateUser,
  requireAdmin,
  async (_req, res) => {
    try {
      const settings = await prisma.orderSettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
      });

      return res.status(200).json({
        message: "Sipariş ayarları başarıyla getirildi.",
        settings,
      });
    } catch (error) {
      console.error("Sipariş ayarları getirme hatası:", error);

      return res.status(500).json({
        message: "Sipariş ayarları alınamadı.",
      });
    }
  },
);

// Sipariş ayarlarını güncelle
app.put(
  "/api/admin/order-settings",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const {
        preparationTimeDays,
        allowCancellation,
        cancellationWindowHours,
      } = req.body;

      const parsedPreparationTimeDays = Number(preparationTimeDays);
      const parsedCancellationWindowHours = Number(cancellationWindowHours);

      // Hazırlık süresi kontrolü
      if (
        !Number.isInteger(parsedPreparationTimeDays) ||
        parsedPreparationTimeDays < 0 ||
        parsedPreparationTimeDays > 30
      ) {
        return res.status(400).json({
          message: "Hazırlık süresi 0-30 gün arasında olmalıdır.",
        });
      }

      // İptal izni kontrolü
      if (typeof allowCancellation !== "boolean") {
        return res.status(400).json({
          message: "Sipariş iptal ayarı geçersiz.",
        });
      }

      // İptal süresi kontrolü
      if (
        !Number.isInteger(parsedCancellationWindowHours) ||
        parsedCancellationWindowHours < 1 ||
        parsedCancellationWindowHours > 168
      ) {
        return res.status(400).json({
          message: "İptal süresi 1-168 saat arasında olmalıdır.",
        });
      }

      const settingsData = {
        preparationTimeDays: parsedPreparationTimeDays,
        allowCancellation,
        cancellationWindowHours: parsedCancellationWindowHours,
      };

      const settings = await prisma.orderSettings.upsert({
        where: { id: 1 },
        create: {
          id: 1,
          ...settingsData,
        },
        update: settingsData,
      });

      return res.status(200).json({
        message: "Sipariş ayarları başarıyla kaydedildi.",
        settings,
      });
    } catch (error) {
      console.error("Sipariş ayarları güncelleme hatası:", error);

      return res.status(500).json({
        message: "Sipariş ayarları kaydedilemedi.",
      });
    }
  },
);

// Admin paneli dashboard verileri
app.get(
  "/api/admin/dashboard",
  authenticateUser,
  requireAdmin,
  async (_req, res) => {
    try {
      const [
        userCount,
        productCount,
        orderCount,
        pendingOrderCount,
        deliveredOrderCount,
        lowStockProductCount,
        revenueResult,
        recentOrders,
        lastSevenDaysOrders,
      ] = await Promise.all([
        prisma.user.count(),

        prisma.product.count(),

        prisma.order.count(),

        prisma.order.count({
          where: { status: "PENDING" },
        }),

        prisma.order.count({
          where: { status: "DELIVERED" },
        }),

        prisma.product.count({
          where: {
            isActive: true,
            stock: { lte: 5 },
          },
        }),

        prisma.order.aggregate({
          where: {
            status: { not: "CANCELLED" },
          },
          _sum: {
            total: true,
          },
        }),

        prisma.order.findMany({
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
            items: {
              select: {
                quantity: true,
              },
            },
          },
        }),

        prisma.order.findMany({
          where: {
            status: { not: "CANCELLED" },
            createdAt: {
              gte: (() => {
                const date = new Date();
                date.setDate(date.getDate() - 6);
                date.setHours(0, 0, 0, 0);
                return date;
              })(),
            },
          },
          select: {
            total: true,
            createdAt: true,
          },
        }),
      ]);

      // Son 7 günlük satış grafiği
      const salesChart = Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - index));
        date.setHours(0, 0, 0, 0);

        const key = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const dayOrders = lastSevenDaysOrders.filter((order) => {
          const orderDate = new Date(order.createdAt);

          const orderKey = [
            orderDate.getFullYear(),
            String(orderDate.getMonth() + 1).padStart(2, "0"),
            String(orderDate.getDate()).padStart(2, "0"),
          ].join("-");

          return orderKey === key;
        });

        return {
          date: key,
          label: date.toLocaleDateString("tr-TR", {
            day: "2-digit",
            month: "short",
          }),
          revenue: dayOrders.reduce(
            (sum, order) => sum + Number(order.total),
            0,
          ),
          orderCount: dayOrders.length,
        };
      });

      return res.status(200).json({
        message: "Dashboard verileri başarıyla getirildi.",

        stats: {
          userCount,
          productCount,
          orderCount,
          pendingOrderCount,
          deliveredOrderCount,
          lowStockProductCount,
          totalRevenue: Number(revenueResult._sum.total ?? 0),
        },

        salesChart,

        recentOrders: recentOrders.map((order) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          customerName: order.user.name,
          customerEmail: order.user.email,
          status: order.status,
          total: Number(order.total),
          itemCount: order.items.length,
          totalQuantity: order.items.reduce(
            (sum, item) => sum + item.quantity,
            0,
          ),
          createdAt: order.createdAt,
        })),
      });
    } catch (error) {
      console.error("Admin dashboard hatası:", error);

      return res.status(500).json({
        message: "Admin paneli verileri alınamadı.",
      });
    }
  },
);

/* -------------------- ADMIN ORDERS API -------------------- */

// Admin tüm kullanıcıların siparişlerini görüntüleyebilir
app.get(
  "/api/admin/orders",
  authenticateUser,
  requireAdmin,
  async (_req, res) => {
    try {
      const orders = await prisma.order.findMany({
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          items: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json({
        message: "Siparişler başarıyla getirildi.",
        orders,
      });
    } catch (error) {
      console.error("Admin sipariş listeleme hatası:", error);

      return res.status(500).json({
        message: "Siparişler alınırken bir hata oluştu.",
      });
    }
  },
);

/* -------------------- ADMIN ORDER STATUS API -------------------- */

type AdminOrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

app.patch(
  "/api/admin/orders/:id/status",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const orderId = Number(req.params.id);
      const { status } = req.body;

      const allowedStatuses: AdminOrderStatus[] = [
        "PENDING",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
      ];

      if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
          message: "Geçersiz sipariş numarası.",
        });
      }

      if (
        typeof status !== "string" ||
        !allowedStatuses.includes(status as AdminOrderStatus)
      ) {
        return res.status(400).json({
          message: "Geçersiz sipariş durumu.",
        });
      }

      const newStatus = status as AdminOrderStatus;

      const result = await prisma.$transaction(async (tx) => {
        const existingOrder = await tx.order.findUnique({
          where: {
            id: orderId,
          },
          include: {
            items: true,
          },
        });

        if (!existingOrder) {
          return {
            type: "NOT_FOUND" as const,
          };
        }

        const currentStatus = existingOrder.status as AdminOrderStatus;

        const updateResult = await tx.order.updateMany({
          where: {
            id: orderId,
            status: currentStatus,
          },
          data: {
            status: newStatus,
          },
        });

        if (updateResult.count !== 1) {
          return {
            type: "CONFLICT" as const,
          };
        }

        if (currentStatus !== "CANCELLED" && newStatus === "CANCELLED") {
          // Aktif sipariş iptal ediliyor: ürünleri stoğa geri ekle
          for (const item of existingOrder.items) {
            if (item.productId === null) {
              continue;
            }

            const stockResult = await tx.product.updateMany({
              where: {
                id: item.productId,
              },
              data: {
                stock: {
                  increment: item.quantity,
                },
              },
            });

            if (stockResult.count !== 1) {
              throw new Error(`STOCK_UPDATE_FAILED:${item.productId}`);
            }
          }
        } else if (currentStatus === "CANCELLED" && newStatus !== "CANCELLED") {
          // İptal edilmiş sipariş tekrar aktif ediliyor: stoktan yeniden düş
          for (const item of existingOrder.items) {
            if (item.productId === null) {
              continue;
            }

            const stockResult = await tx.product.updateMany({
              where: {
                id: item.productId,
                stock: {
                  gte: item.quantity,
                },
              },
              data: {
                stock: {
                  decrement: item.quantity,
                },
              },
            });

            if (stockResult.count !== 1) {
              throw new Error(`INSUFFICIENT_STOCK:${item.productId}`);
            }
          }
        }

        const updatedOrder = await tx.order.findUnique({
          where: {
            id: orderId,
          },
        });

        return {
          type: "SUCCESS" as const,
          order: updatedOrder,
        };
      });

      if (result.type === "NOT_FOUND") {
        return res.status(404).json({
          message: "Sipariş bulunamadı.",
        });
      }

      if (result.type === "CONFLICT") {
        return res.status(409).json({
          message:
            "Sipariş başka bir işlem tarafından güncellendi. Lütfen yenileyin.",
        });
      }

      return res.status(200).json({
        message: "Sipariş durumu başarıyla güncellendi.",
        order: result.order,
      });
     } catch (error) {
      console.error("Admin sipariş güncelleme hatası:", error);

      if (
        error instanceof Error &&
        error.message.startsWith("INSUFFICIENT_STOCK:")
      ) {
        return res.status(400).json({
          message:
            "Sipariş tekrar aktif edilemedi. Ürünlerden en az birinin stoğu yetersiz.",
        });
      }

      return res.status(500).json({
        message: "Sipariş durumu güncellenemedi.",
      });
    }
  },
);

/* -------------------- ADMIN PRODUCTS API -------------------- */

// Admin tüm ürünleri görüntüleyebilir
app.get(
  "/api/admin/products",
  authenticateUser,
  requireAdmin,
  async (_req, res) => {
    try {
      const products = await prisma.product.findMany({
        include: {
          category: true,
          subcategory: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json({
        message: "Ürünler başarıyla getirildi.",
        products,
      });
    } catch (error) {
      console.error("Admin ürün listeleme hatası:", error);

      return res.status(500).json({
        message: "Ürünler alınırken bir hata oluştu.",
      });
    }
  },
);

/* -------------------- ADMIN PRODUCT CREATE API -------------------- */

// Admin yeni ürün ekleyebilir
app.post(
  "/api/admin/products",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const {
        title,
        description,
        price,
        stock,
        imageUrl,
        emoji,
        colors,
        sizes,
        shoeSizes,
        categoryId,
        isActive,
        isFeatured,
        subcategoryId,
      } = req.body;

      if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0 ||
        !Number.isInteger(Number(categoryId))
      ) {
        return res.status(400).json({
          message: "Lütfen ürün bilgilerini doğru şekilde doldurun.",
        });
      }

      if (
        (colors !== undefined &&
          (!Array.isArray(colors) ||
            !colors.every((item) => typeof item === "string"))) ||
        (sizes !== undefined &&
          (!Array.isArray(sizes) ||
            !sizes.every((item) => typeof item === "string"))) ||
        (shoeSizes !== undefined &&
          (!Array.isArray(shoeSizes) ||
            !shoeSizes.every((item) => Number.isInteger(item) && item > 0)))
      ) {
        return res.status(400).json({
          message: "Ürün seçenekleri geçersiz.",
        });
      }

      const category = await prisma.category.findUnique({
        where: { id: Number(categoryId) },
      });

      if (!category) {
        return res.status(400).json({
          message: "Seçilen kategori bulunamadı.",
        });
      }
      if (subcategoryId !== undefined && subcategoryId !== null) {
        const subcategory = await prisma.subcategory.findFirst({
          where: {
            id: Number(subcategoryId),
            categoryId: Number(categoryId),
          },
        });

        if (!subcategory) {
          return res.status(400).json({
            message: "Seçilen alt kategori bu ana kategoriye ait değil.",
          });
        }
      }

      const slugBase = title
        .trim()
        .toLocaleLowerCase("tr-TR")
        .replace(/ı/g, "i")
        .replace(/ğ/g, "g")
        .replace(/ü/g, "u")
        .replace(/ş/g, "s")
        .replace(/ö/g, "o")
        .replace(/ç/g, "c")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const slug = `${slugBase}-${Date.now()}`;

      const product = await prisma.product.create({
        data: {
          title: title.trim(),
          slug,
          description: description.trim(),
          price: Number(price),
          stock: Number(stock),
          imageUrl: imageUrl?.trim() || null,
          emoji:
            typeof emoji === "string" && emoji.trim() ? emoji.trim() : "🛍️",
          colors: colors ?? [],
          sizes: sizes ?? [],
          shoeSizes: shoeSizes ?? [],
          isActive: isActive ?? true,
          isFeatured: isFeatured ?? false,
          categoryId: Number(categoryId),
          subcategoryId:
            subcategoryId !== undefined && subcategoryId !== null
              ? Number(subcategoryId)
              : null,
        },
        include: {
          category: true,
          subcategory: true,
        },
      });

      return res.status(201).json({
        message: "Ürün başarıyla oluşturuldu.",
        product,
      });
    } catch (error) {
      console.error("Admin ürün oluşturma hatası:", error);

      return res.status(500).json({
        message: "Ürün oluşturulurken bir hata oluştu.",
      });
    }
  },
);

/* -------------------- ADMIN PRODUCT UPDATE API -------------------- */

// Admin ürün bilgilerini güncelleyebilir
app.patch(
  "/api/admin/products/:id",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Geçersiz ürün numarası.",
        });
      }

      const {
        title,
        description,
        price,
        stock,
        imageUrl,
        emoji,
        colors,
        sizes,
        shoeSizes,
        categoryId,
        subcategoryId,
        isActive,
        isFeatured,
      } = req.body;

      const existingProduct = await prisma.product.findUnique({
        where: { id },
      });

      if (!existingProduct) {
        return res.status(404).json({
          message: "Ürün bulunamadı.",
        });
      }

      if (title !== undefined && (typeof title !== "string" || !title.trim())) {
        return res.status(400).json({
          message: "Ürün adı geçersiz.",
        });
      }

      if (
        description !== undefined &&
        (typeof description !== "string" || !description.trim())
      ) {
        return res.status(400).json({
          message: "Ürün açıklaması geçersiz.",
        });
      }

      if (
        price !== undefined &&
        (!Number.isFinite(Number(price)) || Number(price) <= 0)
      ) {
        return res.status(400).json({
          message: "Ürün fiyatı geçersiz.",
        });
      }

      if (
        stock !== undefined &&
        (!Number.isInteger(Number(stock)) || Number(stock) < 0)
      ) {
        return res.status(400).json({
          message: "Stok miktarı geçersiz.",
        });
      }

      if (
        imageUrl !== undefined &&
        imageUrl !== null &&
        typeof imageUrl !== "string"
      ) {
        return res.status(400).json({
          message: "Görsel adresi geçersiz.",
        });
      }

      if (emoji !== undefined && (typeof emoji !== "string" || !emoji.trim())) {
        return res.status(400).json({
          message: "Ürün simgesi geçersiz.",
        });
      }

      if (
        (colors !== undefined &&
          (!Array.isArray(colors) ||
            !colors.every((item) => typeof item === "string"))) ||
        (sizes !== undefined &&
          (!Array.isArray(sizes) ||
            !sizes.every((item) => typeof item === "string"))) ||
        (shoeSizes !== undefined &&
          (!Array.isArray(shoeSizes) ||
            !shoeSizes.every((item) => Number.isInteger(item) && item > 0)))
      ) {
        return res.status(400).json({
          message: "Ürün seçenekleri geçersiz.",
        });
      }

      if (isActive !== undefined && typeof isActive !== "boolean") {
        return res.status(400).json({
          message: "Ürün durumu geçersiz.",
        });
      }

      if (isFeatured !== undefined && typeof isFeatured !== "boolean") {
        return res.status(400).json({
          message: "Öne çıkarma durumu geçersiz.",
        });
      }

      if (categoryId !== undefined) {
        if (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0) {
          return res.status(400).json({
            message: "Kategori seçimi geçersiz.",
          });
        }

        const category = await prisma.category.findUnique({
          where: { id: Number(categoryId) },
        });

        if (!category) {
          return res.status(400).json({
            message: "Seçilen kategori bulunamadı.",
          });
        }
      }
      const targetCategoryId =
        categoryId !== undefined
          ? Number(categoryId)
          : existingProduct.categoryId;

      if (subcategoryId !== undefined && subcategoryId !== null) {
        const subcategory = await prisma.subcategory.findFirst({
          where: {
            id: Number(subcategoryId),
            categoryId: targetCategoryId,
          },
        });

        if (!subcategory) {
          return res.status(400).json({
            message: "Seçilen alt kategori bu ana kategoriye ait değil.",
          });
        }
      }

      const product = await prisma.product.update({
        where: { id },
        data: {
          ...(title !== undefined && { title: title.trim() }),
          ...(description !== undefined && {
            description: description.trim(),
          }),
          ...(price !== undefined && { price: Number(price) }),
          ...(stock !== undefined && { stock: Number(stock) }),
          ...(imageUrl !== undefined && {
            imageUrl: imageUrl?.trim() || null,
          }),
          ...(emoji !== undefined && { emoji: emoji.trim() }),
          ...(colors !== undefined && { colors }),
          ...(sizes !== undefined && { sizes }),
          ...(shoeSizes !== undefined && { shoeSizes }),
          ...(categoryId !== undefined && {
            categoryId: Number(categoryId),
          }),
          ...(subcategoryId !== undefined && {
            subcategoryId:
              subcategoryId === null ? null : Number(subcategoryId),
          }),
          ...(isActive !== undefined && { isActive }),
          ...(isFeatured !== undefined && { isFeatured }),
        },
        include: {
          category: true,
          subcategory: true,
        },
      });

      return res.status(200).json({
        message: "Ürün başarıyla güncellendi.",
        product,
      });
    } catch (error) {
      console.error("Admin ürün güncelleme hatası:", error);

      return res.status(500).json({
        message: "Ürün güncellenirken bir hata oluştu.",
      });
    }
  },
);

/* -------------------- ADMIN CATEGORIES API -------------------- */

app.get(
  "/api/admin/categories",
  authenticateUser,
  requireAdmin,
  async (_req, res) => {
    try {
      const categories = await prisma.category.findMany({
        include: {
          subcategories: {
            orderBy: {
              name: "asc",
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });

      return res.status(200).json({
        categories,
      });
    } catch (error) {
      console.error("Admin kategori listeleme hatası:", error);

      return res.status(500).json({
        message: "Kategoriler alınırken bir hata oluştu.",
      });
    }
  },
);

/* -------------------- ADMIN USERS API -------------------- */

// Admin tüm kullanıcıları görüntüleyebilir
app.get(
  "/api/admin/users",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const search =
        typeof req.query.search === "string" ? req.query.search.trim() : "";

      const users = await prisma.user.findMany({
        where: search
          ? {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
                {
                  email: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : undefined,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              orders: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json({
        message: "Kullanıcılar başarıyla getirildi.",
        users,
        total: users.length,
      });
    } catch (error) {
      console.error("Admin kullanıcı listeleme hatası:", error);

      return res.status(500).json({
        message: "Kullanıcılar alınırken bir hata oluştu.",
      });
    }
  },
);

/* -------------------- ADMIN USER DETAIL API -------------------- */

// Admin belirli bir kullanıcının bilgilerini ve sipariş geçmişini görüntüleyebilir
app.get(
  "/api/admin/users/:id",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const userId = Number(req.params.id);

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
          message: "Geçersiz kullanıcı ID.",
        });
      }

      const user = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          birthDate: true,
          role: true,
          createdAt: true,

          _count: {
            select: {
              orders: true,
            },
          },

          orders: {
            orderBy: {
              createdAt: "desc",
            },
            select: {
              id: true,
              orderNumber: true,
              status: true,
              subtotal: true,
              shippingCost: true,
              total: true,
              createdAt: true,

              items: {
                select: {
                  id: true,
                  productTitle: true,
                  productSlug: true,
                  selectedOption: true,
                  unitPrice: true,
                  quantity: true,
                  lineTotal: true,
                },
              },
            },
          },
        },
      });

      if (!user) {
        return res.status(404).json({
          message: "Kullanıcı bulunamadı.",
        });
      }

      return res.status(200).json({
        message: "Kullanıcı detayları başarıyla getirildi.",
        user,
      });
    } catch (error) {
      console.error("Admin kullanıcı detay hatası:", error);

      return res.status(500).json({
        message: "Kullanıcı detayları alınırken bir hata oluştu.",
      });
    }
  },
);

/* -------------------- ADMIN REPORTS API -------------------- */
// Admin satış ve ürün raporlarını görüntüleyebilir
app.get(
  "/api/admin/reports",
  authenticateUser,
  requireAdmin,
  async (req, res) => {
    try {
      const requestedDays = Number(req.query.days ?? 30);
      const allowedDays = [7, 30, 90];

      if (!allowedDays.includes(requestedDays)) {
        return res.status(400).json({
          message: "Geçersiz rapor tarih aralığı.",
        });
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - (requestedDays - 1));
      startDate.setHours(0, 0, 0, 0);

      const orders = await prisma.order.findMany({
        where: {
          createdAt: {
            gte: startDate,
          },
        },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
          createdAt: true,
          items: {
            select: {
              productTitle: true,
              quantity: true,
              lineTotal: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      const validOrders = orders.filter(
        (order) => order.status !== "CANCELLED",
      );

      const totalRevenue = validOrders.reduce(
        (sum, order) => sum + Number(order.total),
        0,
      );

      const totalOrderCount = orders.length;
      const validOrderCount = validOrders.length;

      const totalQuantity = validOrders.reduce(
        (sum, order) =>
          sum +
          order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
        0,
      );

      // Sipariş durumlarının dağılımı
      const statusCounts = {
        PENDING: 0,
        PROCESSING: 0,
        SHIPPED: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      };

      orders.forEach((order) => {
        statusCounts[order.status]++;
      });

      // Günlük satış verileri
      const dailySales = Array.from({ length: requestedDays }, (_, index) => {
        const date = new Date(startDate);
        date.setDate(date.getDate() + index);

        const dateKey = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const dayOrders = validOrders.filter((order) => {
          const orderDate = new Date(order.createdAt);

          const orderKey = [
            orderDate.getFullYear(),
            String(orderDate.getMonth() + 1).padStart(2, "0"),
            String(orderDate.getDate()).padStart(2, "0"),
          ].join("-");

          return orderKey === dateKey;
        });

        return {
          date: dateKey,
          label: date.toLocaleDateString("tr-TR", {
            day: "2-digit",
            month: "short",
          }),
          revenue: dayOrders.reduce(
            (sum, order) => sum + Number(order.total),
            0,
          ),
          orderCount: dayOrders.length,
        };
      });

      // En çok satılan ürünler
      const productSales = new Map<
        string,
        { productTitle: string; quantity: number; revenue: number }
      >();

      validOrders.forEach((order) => {
        order.items.forEach((item) => {
          const existing = productSales.get(item.productTitle);

          if (existing) {
            existing.quantity += item.quantity;
            existing.revenue += Number(item.lineTotal);
          } else {
            productSales.set(item.productTitle, {
              productTitle: item.productTitle,
              quantity: item.quantity,
              revenue: Number(item.lineTotal),
            });
          }
        });
      });

      const topProducts = Array.from(productSales.values())
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      return res.status(200).json({
        message: "Satış raporları başarıyla getirildi.",

        period: {
          days: requestedDays,
          startDate,
          endDate: new Date(),
        },

        summary: {
          totalRevenue,
          totalOrderCount,
          validOrderCount,
          cancelledOrderCount: statusCounts.CANCELLED,
          averageOrderValue:
            validOrderCount > 0 ? totalRevenue / validOrderCount : 0,
          totalQuantity,
        },

        statusCounts,
        dailySales,
        topProducts,
      });
    } catch (error) {
      console.error("Admin raporları hatası:", error);

      return res.status(500).json({
        message: "Satış raporları alınırken bir hata oluştu.",
      });
    }
  },
);
app.use(
  (
    error: unknown,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error("Beklenmeyen sunucu hatası:", error);

    if (res.headersSent) {
      return next(error);
    }

    return res.status(500).json({
      message: "Beklenmeyen bir sunucu hatası oluştu.",
    });
  },
);

app.listen(PORT, () => {
  console.log(`ShopSphere backend is running on http://localhost:${PORT}`);
});
