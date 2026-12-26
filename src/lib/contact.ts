export const emailAddress = "silvo@diomotion.com";

export function emailHref(subject: string) {
	return `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}`;
}
