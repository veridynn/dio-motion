export type Phase = "idle" | "sending" | "success" | "error";

export interface Draft {
	name: string;
	email: string;
	message: string;
}

// How a result reaches a screen reader: by focus, by a live region when the
// visitor has moved on, or not at all when a state button showed it.
export type Announce = "focus" | "alert" | "none";

export interface ResultProps {
	phase: Phase;
	draft: Draft;
	still: boolean;
	announce: Announce;
	onsend: () => void;
	onretry: () => void;
}
