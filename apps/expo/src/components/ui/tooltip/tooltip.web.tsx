import {
	cloneElement,
	type PointerEvent as ReactPointerEvent,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { Text } from "../text";
import type { TooltipProps } from "./tooltip.types";

const VIEWPORT_INSET = 10;

const APPEARANCE = {
	rail: "rounded-[5px] border border-separator bg-surface-sidebar px-drawer-inline py-drawer-item-gap",
	footer: "rounded-sm bg-surface-sidebar px-[10px] py-[6px]",
	post: "rounded-sm bg-label-primary px-[10px] py-[6px]",
};

let tooltipCount = 0;
let lastInput: "keyboard" | "touch" | "pointer" | undefined;

function trackKeyboardInput() {
	lastInput = "keyboard";
}

function trackPointerInput(event: PointerEvent) {
	lastInput = event.pointerType === "touch" ? "touch" : "pointer";
}

function observeInput() {
	if (tooltipCount++ === 0) {
		document.addEventListener("keydown", trackKeyboardInput, true);
		document.addEventListener("pointerdown", trackPointerInput, true);
	}
	return () => {
		if (--tooltipCount === 0) {
			document.removeEventListener("keydown", trackKeyboardInput, true);
			document.removeEventListener("pointerdown", trackPointerInput, true);
		}
	};
}

function containsTarget(
	element: HTMLElement | null,
	target: EventTarget | null,
) {
	return element !== null && target instanceof Node && element.contains(target);
}

export function Tooltip({
	label,
	delay,
	isDisabled,
	appearance = "footer",
	children,
}: TooltipProps) {
	const [isOpen, setIsOpen] = useState(false);
	const trigger = useRef<HTMLElement | null>(null);
	const bubble = useRef<HTMLDivElement>(null);
	const id = useId();
	const childRef = children.props.ref;
	const visible = isOpen && !isDisabled;

	useEffect(observeInput, []);

	useEffect(() => {
		const element = trigger.current;
		if (!element || isDisabled) {
			setIsOpen(false);
			return;
		}
		let timer: ReturnType<typeof setTimeout> | undefined;
		let pointer: { x: number; y: number } | undefined;
		let awaitingPointerMove = false;

		function handleMove(event: PointerEvent) {
			if (event.pointerType === "touch") return;
			pointer = { x: event.clientX, y: event.clientY };
			if (!awaitingPointerMove) return;
			awaitingPointerMove = false;
			clearTimeout(timer);
			timer = setTimeout(() => {
				timer = undefined;
				setIsOpen(true);
			}, delay);
		}

		function pointerStayedStill(event: PointerEvent) {
			return pointer?.x === event.clientX && pointer.y === event.clientY;
		}

		function closeAfterScrollLeave(event: PointerEvent) {
			if (pointerStayedStill(event)) return;
			window.removeEventListener("pointermove", closeAfterScrollLeave, true);
			if (
				containsTarget(element, event.target) ||
				containsTarget(bubble.current, event.target)
			)
				return;
			stop();
		}

		function stop() {
			clearTimeout(timer);
			timer = undefined;
			pointer = undefined;
			awaitingPointerMove = false;
			window.removeEventListener("pointermove", closeAfterScrollLeave, true);
			setIsOpen(false);
		}

		function handleEnter(event: PointerEvent) {
			if (
				event.pointerType === "touch" ||
				element?.matches(':disabled, [aria-disabled="true"]')
			)
				return;
			// Closing a sheet can reveal this trigger beneath a stationary pointer.
			// Wait for movement before starting the hover delay.
			window.removeEventListener("pointermove", closeAfterScrollLeave, true);
			if (containsTarget(bubble.current, event.relatedTarget)) return;
			awaitingPointerMove = true;
		}

		function handleLeave(event: PointerEvent) {
			awaitingPointerMove = false;
			if (
				containsTarget(bubble.current, event.relatedTarget) ||
				element?.matches(":focus-visible")
			) {
				clearTimeout(timer);
				timer = undefined;
				return;
			}
			// Chrome emits a leave when scroll moves the anchor under a still
			// pointer. Keep an open tooltip attached until the pointer moves away.
			if (timer === undefined && event.isTrusted && pointerStayedStill(event)) {
				window.addEventListener("pointermove", closeAfterScrollLeave, true);
				return;
			}
			stop();
		}

		function handleFocus() {
			if (!element?.matches(":focus-visible")) return;
			if (
				lastInput === "touch" ||
				(lastInput !== "keyboard" && window.matchMedia("(hover: none)").matches)
			)
				return;
			clearTimeout(timer);
			timer = undefined;
			setIsOpen(true);
		}

		function handleKey(event: KeyboardEvent) {
			if (
				event.key === "Escape" &&
				!event.isComposing &&
				event.keyCode !== 229
			) {
				stop();
			}
		}

		element.addEventListener("pointerenter", handleEnter);
		element.addEventListener("pointermove", handleMove);
		element.addEventListener("pointerleave", handleLeave);
		element.addEventListener("focus", handleFocus);
		element.addEventListener("blur", stop);
		element.addEventListener("pointerdown", stop);
		element.addEventListener("click", stop);
		document.addEventListener("keydown", handleKey, true);
		document.documentElement.addEventListener("scroll", stop);
		window.addEventListener("resize", stop);
		return () => {
			clearTimeout(timer);
			window.removeEventListener("pointermove", closeAfterScrollLeave, true);
			element.removeEventListener("pointerenter", handleEnter);
			element.removeEventListener("pointermove", handleMove);
			element.removeEventListener("pointerleave", handleLeave);
			element.removeEventListener("focus", handleFocus);
			element.removeEventListener("blur", stop);
			element.removeEventListener("pointerdown", stop);
			element.removeEventListener("click", stop);
			document.removeEventListener("keydown", handleKey, true);
			document.documentElement.removeEventListener("scroll", stop);
			window.removeEventListener("resize", stop);
		};
	}, [delay, isDisabled]);

	useLayoutEffect(() => {
		const element = bubble.current;
		const anchor = trigger.current;
		if (!element || !anchor || !visible) return;

		function place(bubbleElement: HTMLDivElement, triggerElement: HTMLElement) {
			const { width, height } = bubbleElement.getBoundingClientRect();
			const rect = triggerElement.getBoundingClientRect();
			const top =
				appearance !== "footer" && rect.bottom + height <= window.innerHeight
					? rect.bottom
					: rect.top - height;
			const left = Math.max(
				VIEWPORT_INSET,
				Math.min(
					window.innerWidth - VIEWPORT_INSET - width,
					rect.left + (rect.width - width) / 2,
				),
			);
			bubbleElement.style.top = `${top}px`;
			bubbleElement.style.left = `${Math.round(left)}px`;
		}

		const reposition = () => place(element, anchor);
		reposition();
		const observer = new ResizeObserver(reposition);
		observer.observe(element);
		observer.observe(anchor);
		// A nested feed scroll changes the anchor's position, even when its size
		// and focus stay the same. Keep the existing bubble and description.
		let frame: number | undefined;
		function followScroll() {
			if (frame !== undefined) return;
			frame = requestAnimationFrame(() => {
				frame = undefined;
				reposition();
			});
		}
		window.addEventListener("scroll", followScroll, true);

		// A sheet moves its trigger with Reanimated transform writes while it
		// enters or is dragged. Place again after each write, before paint.
		const sheet = anchor.closest("[data-app-sheet]");
		const sheetObserver = new MutationObserver(reposition);
		if (sheet) sheetObserver.observe(sheet, { attributeFilter: ["style"] });

		return () => {
			window.removeEventListener("scroll", followScroll, true);
			if (frame !== undefined) cancelAnimationFrame(frame);
			observer.disconnect();
			sheetObserver.disconnect();
		};
	}, [appearance, visible]);

	function closeBubble() {
		setIsOpen(false);
	}

	function handleBubbleLeave(event: ReactPointerEvent<HTMLDivElement>) {
		if (
			containsTarget(trigger.current, event.relatedTarget) ||
			trigger.current?.matches(":focus-visible")
		)
			return;
		closeBubble();
	}

	function attachTrigger(node: HTMLElement | null) {
		trigger.current = node;
		if (typeof childRef === "function") return childRef(node);
		if (childRef) childRef.current = node;
	}

	return (
		<>
			{cloneElement(children, {
				ref: attachTrigger,
				"aria-describedby":
					[children.props["aria-describedby"], visible ? id : undefined]
						.filter(Boolean)
						.join(" ") || undefined,
			})}
			{visible &&
				createPortal(
					<div
						className={`app-tooltip ${APPEARANCE[appearance]}`}
						id={id}
						ref={bubble}
						role="tooltip"
						onPointerDown={closeBubble}
						onPointerLeave={handleBubbleLeave}
						onWheel={closeBubble}
					>
						<Text
							className={
								appearance === "post" ? "text-surface-primary" : undefined
							}
							size="footnote"
						>
							{label}
						</Text>
					</div>,
					document.body,
				)}
		</>
	);
}
