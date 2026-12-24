import React, { act } from "react";
import { createRoot } from "react-dom/client";
import english from "@/assets/lang/en_us.json";
import InquiryForm from "./InquiryForm";

const { mockUseLang } = vi.hoisted(() => ({ mockUseLang: vi.fn() }));

vi.mock("@/lang/languageContext", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/lang/languageContext")>()),
	useLang: mockUseLang,
}));

vi.mock("@hcaptcha/react-hcaptcha", async () => {
	const ReactModule = await import("react");
	const MockCaptcha = ReactModule.forwardRef(function MockCaptcha(
		{ onVerify }: { onVerify?: (token: string, ekey: string) => void },
		ref: React.ForwardedRef<{ resetCaptcha: () => void }>,
	) {
		ReactModule.useImperativeHandle(ref, () => ({ resetCaptcha: () => undefined }));
		return ReactModule.createElement(
			"button",
			{ type: "button", "data-testid": "captcha-verify", onClick: () => onVerify?.("token-123", "ekey") },
			"verify",
		);
	});
	return { default: MockCaptcha };
});

const resolve = (key: string): unknown =>
	key.split(".").reduce<unknown>(
		(value, part) => (value && typeof value === "object" ? (value as Record<string, unknown>)[part] : undefined),
		english,
	);

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	mockUseLang.mockReturnValue({ lang: "en_us", t: resolve });
	fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
	vi.stubGlobal("fetch", fetchMock);
	container = document.createElement("div");
	document.body.appendChild(container);
	root = createRoot(container);
});

afterEach(() => {
	act(() => root.unmount());
	container.remove();
	vi.unstubAllGlobals();
});

const renderForm = () => act(() => root.render(<InquiryForm />));
const submit = async () => {
	const form = container.querySelector("form")!;
	await act(async () => {
		form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
		await Promise.resolve();
	});
};
const setValue = (name: string, value: string) => {
	const field = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;
	const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")!.set!;
	act(() => {
		setter.call(field, value);
		field.dispatchEvent(new Event("input", { bubbles: true }));
	});
};

test("blocks an empty inquiry and focuses the first missing field", async () => {
	renderForm();
	await submit();
	expect(fetchMock).not.toHaveBeenCalled();
	expect(container.querySelector('[aria-invalid="true"]')?.getAttribute("name")).toBe("name");
	expect(container.textContent).toContain(english.contact.form.error_name);
	expect(container.textContent).toContain(english.contact.form.error_email_required);
	expect(container.textContent).toContain(english.contact.form.error_message);
	expect(container.textContent).toContain(english.contact.form.error_captcha);
	expect(document.activeElement?.getAttribute("name")).toBe("name");
});

test("rejects a malformed email address", async () => {
	renderForm();
	setValue("name", "Sam Stone");
	setValue("email", "sam@");
	setValue("message", "I need a quote for a small web application.");
	await submit();
	expect(fetchMock).not.toHaveBeenCalled();
	expect(container.textContent).toContain(english.contact.form.error_email_invalid);
});

test("submits the inquiry with the captcha token and shows the success state", async () => {
	renderForm();
	setValue("name", "Sam Stone");
	setValue("email", "sam@example.com");
	setValue("message", "I need a quote for a small web application.");
	act(() => container.querySelector<HTMLButtonElement>('[data-testid="captcha-verify"]')!.click());
	await submit();
	expect(fetchMock).toHaveBeenCalledTimes(1);
	const [url, init] = fetchMock.mock.calls[0];
	expect(url).toBe("https://api.web3forms.com/submit");
	expect(init.method).toBe("POST");
	const payload = JSON.parse(init.body);
	expect(payload).toMatchObject({
		name: "Sam Stone",
		email: "sam@example.com",
		message: "I need a quote for a small web application.",
		"h-captcha-response": "token-123",
		botcheck: "",
	});
	expect(payload.access_key).toBeTruthy();
	expect(container.textContent).toContain(english.contact.form.success_title);
	expect(container.querySelector("form")).toBeNull();
});

test("shows a retryable error when Web3Forms rejects the message", async () => {
	fetchMock.mockResolvedValue({ ok: false, json: async () => ({ success: false }) });
	renderForm();
	setValue("name", "Sam Stone");
	setValue("email", "sam@example.com");
	setValue("message", "I need a quote for a small web application.");
	act(() => container.querySelector<HTMLButtonElement>('[data-testid="captcha-verify"]')!.click());
	await submit();
	expect(container.textContent).toContain(english.contact.form.error_generic);
	expect(container.querySelector("form")).not.toBeNull();
});
