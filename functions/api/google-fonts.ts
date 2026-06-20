type GoogleFontApiItem = {
  family: string;
  subsets?: string[];
};

type GoogleFontsApiError = {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
};

type Env = {
  GOOGLE_FONTS_API_KEY?: string;
};

type EventContext = {
  env: Env;
};

export async function onRequestGet(context: EventContext) {
  const apiKey = context.env.GOOGLE_FONTS_API_KEY;

  if (!isUsableGoogleFontsApiKey(apiKey)) {
    return json(
      {
        message:
          "Google Fonts APIキーが未設定です。Cloudflare Pages の環境変数に GOOGLE_FONTS_API_KEY を設定してください。"
      },
      500
    );
  }

  const response = await fetch(
    `https://www.googleapis.com/webfonts/v1/webfonts?key=${encodeURIComponent(apiKey.trim())}&sort=popularity`
  );

  if (!response.ok) {
    return json({ message: await readGoogleFontsError(response) }, response.status);
  }

  const data = (await response.json()) as { items?: GoogleFontApiItem[] };

  return json(
    { items: data.items ?? [] },
    200,
    {
      "Cache-Control": "public, max-age=86400"
    }
  );
}

function isUsableGoogleFontsApiKey(apiKey: string | undefined) {
  if (!apiKey) return false;

  const normalizedKey = apiKey.trim();
  return Boolean(
    normalizedKey &&
      !normalizedKey.includes("your_api_key") &&
      !normalizedKey.includes("your_google_fonts_api_key") &&
      !normalizedKey.includes("XXXX")
  );
}

async function readGoogleFontsError(response: Response) {
  try {
    const data = (await response.json()) as GoogleFontsApiError;
    const message = data.error?.message;
    const status = data.error?.status;
    const code = data.error?.code ?? response.status;

    if (message) {
      return `Google Fonts API responded with ${code}${status ? ` ${status}` : ""}: ${message}`;
    }
  } catch {
    // Fall through to the generic status text.
  }

  return `Google Fonts API responded with HTTP ${response.status} ${response.statusText}`;
}

function json(body: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers
    }
  });
}
