import { SMTLogo } from "@/components/smt-logo";
import { cn } from "@/lib/utils";

export function AuthPageBrand({ className }) {
  return (
    <div className={cn("mx-auto flex w-[58%] max-w-[208px] justify-center text-foreground md:w-[72%] md:max-w-[272px]", className)}>
      <SMTLogo priority />
    </div>
  );
}
