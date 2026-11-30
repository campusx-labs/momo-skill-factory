import { Popover as HeroPopover } from "@heroui/react";
import type { ComponentPropsWithRef } from "react";
import type { PopoverProps } from "./popover.types";

function renderTrigger(props: ComponentPropsWithRef<"button">) {
	// Let React Native Web observe mousedown as well as mouseup.
	return <button {...props} type="button" onMouseDown={undefined} />;
}

export function Popover({
	isOpen,
	onOpenChange,
	"aria-label": label,
	trigger,
	triggerClassName,
	className,
	children,
}: PopoverProps) {
	return (
		<HeroPopover isOpen={isOpen} onOpenChange={onOpenChange}>
			<HeroPopover.Trigger<"button">
				render={renderTrigger}
				aria-label={label}
				className={triggerClassName}
			>
				{trigger}
			</HeroPopover.Trigger>
			<HeroPopover.Content
				placement="bottom end"
				offset={8}
				shouldFlip={false}
				className={className}
			>
				<HeroPopover.Dialog aria-label={label}>{children}</HeroPopover.Dialog>
			</HeroPopover.Content>
		</HeroPopover>
	);
}
