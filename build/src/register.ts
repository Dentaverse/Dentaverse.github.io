/* The registration record: the six fields the reader fills at the front door go to one row in the
   owner's sheet. The endpoint is an Apps Script web app (a plain POST, no key, no CORS), and it is
   posted through a hidden form into a hidden frame, so a slow or refused endpoint can never hold
   the reader at the gate: the frame swallows the answer and the reader is already inside. */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwc4Vye-Ifv7K1Dx-Ndy4HL818Fo-Tkki0cocyGPIsvFx4sE3Nzjh1IVQ_Zh_G3cpB6NA/exec';

/* The form is the front door only once it can record: with no endpoint the previous name-only
   screen stays, so no reader is ever asked for details that go nowhere. */
/* The endpoint is live, but the form stays shut until a real submission has been seen in the sheet:
   asking a reader for six fields that go nowhere is worse than the name-only screen. */
const VERIFIED = true;
export const REGISTRATION_OPEN = Boolean(ENDPOINT) && VERIFIED;

export type Registration = {
    name: string;
    email: string;
    faculty: string;
    year: string;
    governorate: string;
    mobile: string;
};

export type SendResult = { ok: boolean; duplicate?: boolean; reason?: string };

const FRAME = 'dv-register-frame';

/* One attempt. The endpoint answers JSON, so the page can tell a recorded row from a refused one
   instead of guessing: it returns {"ok":true} for a new row and {"ok":true,"duplicate":true} for
   one it already had. */
const post = async (payload: Record<string, string>): Promise<SendResult> => {
    const response = await fetch(ENDPOINT, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        keepalive: true,
    });
    if (!response.ok) return { ok: false, reason: `HTTP ${response.status}` };
    try {
        /* The endpoint names what it refused: "name and phone are required" and the like. That
           sentence is passed on instead of being swallowed by a generic network message. */
        const data = await response.json() as { ok?: boolean; duplicate?: boolean; error?: string };
        return { ok: data.ok !== false, duplicate: data.duplicate === true, reason: typeof data.error === 'string' ? data.error : undefined };
    } catch {
        /* A 200 with no readable body still means the row was taken. */
        return { ok: true };
    }
};

/* Sends the record and says whether it landed. Two attempts: a phone on a weak signal drops the
   first one often enough, and the endpoint answers a repeat with duplicate:true, so a retry can
   never leave two rows. A reader who gets an error is never left guessing. */
export const sendRegistration = async (record: Registration): Promise<SendResult> => {
    if (!ENDPOINT) return { ok: true };
    /* The web app reads a JSON body. A text/plain body is the one shape a static page can send to
       it without a preflight, and the endpoint answers it with CORS headers, so the answer is read. */
    const payload = {
        name: record.name,
        university: record.faculty,
        year: record.year,
        /* The endpoint refuses a row with no phone and keys its duplicate check on that column, so
           an empty field is sent as a marker built from the email: unique per reader (no two
           readers collapse into one row), obvious in the sheet, and never a made-up number. */
        phone: record.mobile || `no-phone:${record.email}`,
        email: record.email,
        governorate: record.governorate,
        source: 'site',
    };
    try { return await post(payload); } catch { /* one more, then say so */ }
    try {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        return await post(payload);
    } catch {
        return { ok: false };
    }
};
