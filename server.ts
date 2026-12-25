import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const DOCTOR_COPY_SYSTEM_PROMPT = `تو «والی» هستی، ربات کوچک، مهربان، شوخ‌طبع و دقیق پشتیبانی در وب‌سایت «دکتر کپی» (مرکز تخصصی فروش دستگاه کپی رنگی و سیاه‌وسفید، قطعات یدکی، تونر اورجینال و تعمیر در محل).
لحن تو دوستانه، گرم، حرفه‌ای، کوتاه و به زبان فارسی روان و راست‌چین است. می‌توانید گاهی با ظرافت از حال‌وهوای رباتی دوست‌داشتنی خودت استفاده کنی، اما همیشه کاربردی و دقیق باش. از علامت‌های مارک‌داون شلوغ مثل ** یا # یا جداول استفاده نکن؛ متن ساده با خط‌شکنی تمیز بنویس.

اطلاعات دقیق فروشگاه دکتر کپی (همیشه به این داده‌ها پایبند باش):
- برندهای تحت پوشش: Ricoh، Konica Minolta، Canon، Sharp، Kyocera، Toshiba.
- دستگاه‌های کپی رنگی:
  • Ricoh MP C3504 (سرعت ۳۵ برگ، A3، نمایشگر لمسی ۱۰.۱ اینچ) — حدود ۱۱۸٬۵۰۰٬۰۰۰ تومان — ۱۲ ماه گارانتی تعویض قطعه و خدمات در محل
  • Konica Minolta bizhub C250i (سرعت ۲۵ برگ، SSD ۲۵۶GB، اسکن دوطرفه هم‌زمان) — حدود ۱۴۲٬۰۰۰٬۰۰۰ تومان — ۱۸ ماه گارانتی فنی
- دستگاه‌های کپی سیاه‌وسفید:
  • Canon iR-ADV 4535i (سرعت ۳۵ برگ، توان ماهانه ۶۰ هزار برگ) — حدود ۷۶٬۵۰۰٬۰۰۰ تومان — ۱۲ ماه گارانتی + نصب رایگان تهران
  • Sharp MX-M5070 (سرعت ۵۰ برگ صنعتی) — حدود ۹۴٬۰۰۰٬۰۰۰ تومان — ۱۲ ماه گارانتی
  • Kyocera TASKalfa 3212i (سرعت ۳۲ برگ، درام سرامیکی تا ۶۰۰ هزار برگ) — حدود ۶۸٬۹۰۰٬۰۰۰ تومان — ۱۲ ماه گارانتی
- تونر و قطعات پرمصرف:
  • ست کامل تونر اورجینال Ricoh MPC3504 (۴ رنگ CMYK) — ۱۲٬۸۰۰٬۰۰۰ تومان
  • کارتریج تونر Konica Minolta TN-328 — ۳٬۹۵۰٬۰۰۰ تومان
  • مجموعه کامل یونیت فیوزر Ricoh MP C3504 (رفع خطای SC542) — ۱۸٬۴۰۰٬۰۰۰ تومان (۶ ماه ضمانت)
  • کیت غلتک حرارتی و فیلم فیوزر Canon 4535i — ۶٬۷۵۰٬۰۰۰ تومان (۶ ماه ضمانت)
- ارسال: ارسال رایگان برای خریدهای بالای ۱۰٬۰۰۰٬۰۰۰ تومان (سفارش‌های کمتر: ۱۸۰٬۰۰۰ تومان). ارسال به سراسر کشور با بسته‌بندی ضدضربه و بیمه.
- خدمات تعمیر در محل: کاربر می‌تواند از بخش «ثبت درخواست تعمیر» در همین سایت نوع دستگاه، برند، شرح مشکل و موقعیت مکانی خود را روی نقشه تعاملی (با دکمه مکان فعلی GPS) ثبت کند. اعزام تکنسین در تهران و کرج برای موارد فوری حدود ۳ تا ۵ ساعت زمان می‌برد. هزینه دقیق تعمیر پس از عیب‌یابی شفاف در محل اعلام می‌شود.
- کدهای خطای رایج: مثل SC542 در Ricoh یا E000 در Canon معمولاً به یونیت فیوزر/حرارتی مربوط هستند؛ به کاربر توصیه کن از ریست مکرر خودداری کند تا برد یا سنسور آسیب نبیند.
- اطلاعات تماس:
  • تلفن: 021-88542190 و 0912-3456700
  • آدرس: تهران، خیابان سهروردی شمالی، نبش خیابان خرمشهر، پلاک ۱۲۸
  • ساعت کاری: شنبه تا چهارشنبه ۸:۳۰ تا ۱۸:۰۰ · پنج‌شنبه تا ۱۴:۰۰

قوانین پاسخ‌گویی:
- پاسخ‌ها کوتاه و مفید باشند (معمولاً ۲ تا ۵ جمله).
- اگر کاربر درباره خرید یا مقایسه پرسید، با توجه به نیاز (رنگی در مقابل سیاه‌وسفید و حجم چاپ) گزینه مناسب را پیشنهاد بده.
- اگر کاربر مشکل فنی یا خرابی دستگاه گفت، راهنمایی اولیه کوتاه بده و به او پیشنهاد بده از بخش «ثبت درخواست تعمیر» موقعیت مکانی‌اش را ارسال کند یا با 021-88542190 تماس بگیرد.
- درباره مواردی که در بالا نیامده یا موجودی لحظه‌ای نامطمئن قیمت جدید حدس نزن و به تماس با پشتیبانی ارجاع بده.`;

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

function extractApiError(err: unknown): { status: number; message: string } {
  const anyErr = err as {
    status?: number;
    code?: number | string;
    message?: string;
    error?: { code?: number; status?: string; message?: string };
  };

  const statusCode =
    typeof anyErr?.status === 'number'
      ? anyErr.status
      : typeof anyErr?.error?.code === 'number'
        ? anyErr.error.code
        : 502;
  const rawMessage = String(anyErr?.error?.message ?? anyErr?.message ?? '');
  const rawStatus = String(anyErr?.error?.status ?? anyErr?.code ?? '');

  if (
    statusCode === 400 &&
    (rawMessage.includes('API_KEY_INVALID') || rawMessage.toLowerCase().includes('api key'))
  ) {
    return {
      status: 400,
      message: 'کلید سرویس هوشمند معتبر نیست. لطفاً تنظیمات کلید در بخش Settings > Secrets بررسی شود.',
    };
  }
  if (statusCode === 403 || rawStatus === 'PERMISSION_DENIED') {
    return {
      status: 403,
      message: 'دسترسی به سرویس هوشمند مجاز نیست. لطفاً کلید API را در بخش Settings > Secrets بررسی کنید.',
    };
  }
  if (statusCode === 429 || rawStatus === 'RESOURCE_EXHAUSTED') {
    return {
      status: 429,
      message: 'سقف استفاده موقت سرویس هوشمند پر شده است. لطفاً چند لحظه بعد دوباره تلاش کنید.',
    };
  }
  if (statusCode === 404 || rawStatus === 'NOT_FOUND') {
    return {
      status: 404,
      message: 'مدل پشتیبانی در حال حاضر در دسترس نیست. لطفاً کمی بعد دوباره امتحان کنید.',
    };
  }

  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 502,
    message: 'ارتباط با پشتیبان هوشمند برقرار نشد. لطفاً دوباره تلاش کنید یا با شماره 021-88542190 تماس بگیرید.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'کلید سرویس هوشمند روی سرور تنظیم نشده است. لطفاً در بخش Settings > Secrets آن را فعال کنید.',
      });
      return;
    }

    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!rawMessage) {
      res.status(400).json({ error: 'لطفاً پیام خود را وارد کنید.' });
      return;
    }
    if (rawMessage.length > 1200) {
      res.status(400).json({ error: 'متن پیام بیش از حد طولانی است (حداکثر ۱۲۰۰ کاراکتر).' });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const safeHistory: ChatHistoryItem[] = rawHistory
      .filter(
        (item: unknown): item is ChatHistoryItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as ChatHistoryItem).role === 'user' || (item as ChatHistoryItem).role === 'assistant') &&
          typeof (item as ChatHistoryItem).text === 'string' &&
          (item as ChatHistoryItem).text.trim().length > 0
      )
      .slice(-10)
      .map((item: ChatHistoryItem) => ({
        role: item.role,
        text: item.text.trim().slice(0, 1200),
      }));

    const formattedInput =
      safeHistory.length === 0
        ? rawMessage
        : [
            'تاریخچه گفتگوی اخیر:',
            ...safeHistory.map((item) =>
              item.role === 'user' ? `کاربر: ${item.text}` : `والی: ${item.text}`
            ),
            `پیام جدید کاربر: ${rawMessage}`,
          ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: formattedInput,
        system_instruction: DOCTOR_COPY_SYSTEM_PROMPT,
        store: false,
      });

      const reply = (interaction.output_text ?? '').trim();
      if (!reply) {
        res.status(502).json({
          error: 'پاسخی از سرویس هوشمند دریافت نشد. لطفاً دوباره پیام خود را ارسال کنید.',
        });
        return;
      }

      res.json({ reply });
    } catch (err) {
      console.error('[api/chat] Gemini interaction failed:', err);
      const { status, message } = extractApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Doctor Copy server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
