// Doğrulama kurallarının testleri.
import { describe, expect, test } from "vitest";
import { validateEvent, validateRegistration } from "@/lib/validation";
import { validAttendee, validEvent } from "./helpers";

const CAPACITY_ERROR = "Kontenjan 1 veya daha büyük bir tam sayı olmalı.";

function eventErrors(fields: Record<string, unknown>): string[] {
  const result = validateEvent({ ...validEvent, ...fields });
  return result.ok ? [] : result.errors;
}

function registrationErrors(fields: Record<string, unknown>): string[] {
  const result = validateRegistration({ ...validAttendee, ...fields });
  return result.ok ? [] : result.errors;
}

describe("etkinlik doğrulama", () => {
  test("geçerli etkinlik kabul edilir", () => {
    expect(validateEvent(validEvent)).toEqual({ ok: true, value: validEvent });
  });

  test("formdan metin olarak gelen kontenjan sayıya çevrilir", () => {
    const result = validateEvent({ ...validEvent, capacity: "25" });
    expect(result).toMatchObject({ ok: true, value: { capacity: 25 } });
  });

  test("başlığın başındaki ve sonundaki boşluklar silinir", () => {
    const result = validateEvent({ ...validEvent, title: "  Atölye  " });
    expect(result).toMatchObject({ ok: true, value: { title: "Atölye" } });
  });

  test.each(["", "   ", undefined])("boş başlık reddedilir: %j", (title) => {
    expect(eventErrors({ title })).toEqual(["Başlık boş olamaz."]);
  });

  test("boş yer reddedilir", () => {
    expect(eventErrors({ location: "" })).toEqual(["Yer boş olamaz."]);
  });

  test.each(["", "yarın", "2030-13-01", "2030-02-30"])(
    "geçersiz tarih reddedilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual(["Geçerli bir tarih girin."]);
    },
  );

  test("geçmiş tarih reddedilir", () => {
    const result = validateEvent({ ...validEvent, date: "2030-01-14" }, "2030-01-15");
    expect(result).toEqual({
      ok: false,
      reason: "invalid",
      errors: ["Etkinlik tarihi bugünden önce olamaz."],
    });
  });

  test.each(["2030-01-15", "2030-01-16"])(
    "bugün ve ileri tarih kabul edilir: %j",
    (date) => {
      const result = validateEvent({ ...validEvent, date }, "2030-01-15");
      expect(result).toMatchObject({ ok: true, value: { date } });
    },
  );

  test("kontenjan 1 olabilir", () => {
    expect(eventErrors({ capacity: 1 })).toEqual([]);
  });

  test.each([0, -5, 2.5, "", "çok", null])(
    "geçersiz kontenjan reddedilir: %j",
    (capacity) => {
      expect(eventErrors({ capacity })).toEqual([CAPACITY_ERROR]);
    },
  );

  test("birden fazla hata birlikte döner", () => {
    expect(eventErrors({ title: "", capacity: 0 })).toEqual([
      "Başlık boş olamaz.",
      CAPACITY_ERROR,
    ]);
  });

  test("açıklama boş bırakılabilir", () => {
    const result = validateEvent(validEvent);
    expect(result).toMatchObject({ ok: true, value: { description: null } });
  });

  test("açıklamalı etkinlik kabul edilir", () => {
    const result = validateEvent({ ...validEvent, description: "Özet metin" });
    expect(result).toMatchObject({
      ok: true,
      value: { description: "Özet metin" },
    });
  });

  test("boşluklu açıklama silinip boşsa null olur", () => {
    const result = validateEvent({ ...validEvent, description: "   " });
    expect(result).toMatchObject({ ok: true, value: { description: null } });
  });

  test("500 karakter açıklama kabul edilir", () => {
    expect(eventErrors({ description: "a".repeat(500) })).toEqual([]);
  });

  test("501 karakter açıklama reddedilir", () => {
    expect(eventErrors({ description: "a".repeat(501) })).toEqual([
      "Açıklama en fazla 500 karakter olabilir.",
    ]);
  });
});

describe("katılımcı doğrulama", () => {
  test("geçerli katılımcı kabul edilir", () => {
    expect(validateRegistration(validAttendee)).toEqual({
      ok: true,
      value: validAttendee,
    });
  });

  test("boş ad soyad reddedilir", () => {
    expect(registrationErrors({ fullName: " " })).toEqual([
      "Ad soyad boş olamaz.",
    ]);
  });

  test("boş e-posta reddedilir", () => {
    expect(registrationErrors({ email: "" })).toEqual(["E-posta boş olamaz."]);
  });

  test.each(["deneme", "deneme@", "@example.com", "a b@example.com"])(
    "biçimi hatalı e-posta reddedilir: %j",
    (email) => {
      expect(registrationErrors({ email })).toEqual([
        "Geçerli bir e-posta adresi girin.",
      ]);
    },
  );
});
