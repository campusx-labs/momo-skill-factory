import { Image } from "@/components/ui/image";

const logo = require("../../../assets/branding/momo-with-glasses-transparent.png");

export function BrandLogo({ desktop }: { desktop: boolean }) {
	return (
		<Image
			source={logo}
			contentFit="contain"
			accessibilityLabel="Momo Skill Factory"
			className={desktop ? "w-[52px] h-[52px]" : "w-10 h-10"}
		/>
	);
}
