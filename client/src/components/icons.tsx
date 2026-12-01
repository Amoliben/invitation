/** Icons: Lucide, drawn with a thinner stroke to suit the elegant style. */
import type { ComponentType } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft as LChevronLeft,
  ChevronRight as LChevronRight,
  Church,
  Clock,
  Copy,
  Gift,
  Info,
  Link2,
  Mail,
  MapPin,
  Menu,
  Music,
  Navigation,
  PartyPopper,
  Play,
  Share2,
  Upload,
  X,
  ZoomIn,
  type LucideProps,
} from "lucide-react";

type IconProps = LucideProps;
const thin = (Icon: ComponentType<LucideProps>, strokeWidth = 1.5) =>
  function ThinIcon(p: IconProps) {
    return <Icon strokeWidth={strokeWidth} aria-hidden="true" {...p} />;
  };

export const CloseIcon = thin(X);
export const MenuIcon = thin(Menu, 1.6);
export const ChevronLeft = thin(LChevronLeft, 1.3);
export const ChevronRight = thin(LChevronRight, 1.3);
export const ChevronDownIcon = thin(ChevronDown);
export const ArrowDownIcon = thin(ArrowDown);
export const ArrowUpIcon = thin(ArrowUp, 1.8);
export const ZoomIcon = thin(ZoomIn);
export const MusicIcon = thin(Music, 1.6);
export const MailIcon = thin(Mail, 1.8);
export const PlayIcon = (p: IconProps) => <Play fill="currentColor" strokeWidth={0} aria-hidden="true" {...p} />;
export const CopyIcon = thin(Copy, 1.8);
export const CheckIcon = thin(Check, 2.2);
export const UploadIcon = thin(Upload, 1.6);
export const CalendarIcon = thin(CalendarDays);
export const ClockIcon = thin(Clock);
export const ChurchIcon = thin(Church);
export const PartyIcon = thin(PartyPopper);
export const PinIcon = thin(MapPin);
export const InfoIcon = thin(Info);
export const DirectionsIcon = thin(Navigation, 1.8);
export const ShareIcon = thin(Share2, 1.8);
export const LinkIcon = thin(Link2, 1.8);
export const GiftIcon = thin(Gift, 1.6);

/** Brand marks (Lucide doesn't ship brand logos). */
export const socialPaths = {
  Instagram:
    "M12 2.2c3.2 0 3.6 0 4.9.07 3.3.15 4.8 1.7 4.95 4.95.06 1.3.07 1.7.07 4.9s0 3.6-.07 4.9c-.15 3.2-1.65 4.8-4.95 4.95-1.3.06-1.7.07-4.9.07s-3.6 0-4.9-.07c-3.3-.15-4.8-1.75-4.95-4.95C2.08 15.6 2.07 15.2 2.07 12s0-3.6.07-4.9C2.29 3.9 3.79 2.39 7.1 2.27 8.4 2.2 8.8 2.2 12 2.2Zm0 4.8a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.25a3.25 3.25 0 1 1 0-6.5 3.25 3.25 0 0 1 0 6.5Zm5.2-9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z",
  Facebook: "M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H8v3h3v7h3v-7h3l1-3h-4V9c0-.6.4-1 1-1Z",
  Telegram:
    "M21.5 4.3 2.9 11.5c-1.3.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.8-1.4-1.1ZM8.3 14.1l9.9-6.3c.5-.3.9-.1.5.2l-8.4 7.6-.3 3.5-1.7-5Z",
  WhatsApp:
    "M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.99.95-2.26.24-.27.53-.34.71-.34h.51c.16 0 .38-.06.6.46.23.54.77 1.87.84 2 .07.14.11.3.02.48-.09.18-.14.29-.27.45-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.7 1.16 1.51 1.88 1.04.92 1.91 1.21 2.18 1.35.27.13.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.58.75 1.85.88.27.14.45.2.52.32.07.11.07.66-.17 1.34Z",
};

export function BrandIcon({ name, size = 20 }: { name: keyof typeof socialPaths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={socialPaths[name]} />
    </svg>
  );
}
