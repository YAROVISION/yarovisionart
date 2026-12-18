import { BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ROUTE_APP_DOCS } from "@/app-routes";
import { buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface DocsIconLinkProps {
  tooltipSide?: "top" | "bottom";
}

export function DocsIconLink({ tooltipSide }: DocsIconLinkProps) {
  const { t } = useTranslation("common");
  const label = t("documentation");

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={`~${ROUTE_APP_DOCS}`}
            aria-label={label}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <BookOpen aria-hidden />
          </Link>
        }
      />
      <TooltipContent side={tooltipSide}>{label}</TooltipContent>
    </Tooltip>
  );
}
