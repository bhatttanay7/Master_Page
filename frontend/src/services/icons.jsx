import {
  Check,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  FileText,
  Layers3,
  MoreHorizontal,
  Palette,
  PanelsTopLeft,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Soup,
  Trash2,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";

export const icons = {
  Check,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  FileText,
  Layers3,
  MoreHorizontal,
  Palette,
  PanelsTopLeft,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Soup,
  Trash2,
  TriangleAlert,
  Users,
  X,
};

export function getIcon(name, size = 18, className) {
  const Icon = icons[name] || CircleHelp;
  return <Icon size={size} className={className} strokeWidth={1.8} />;
}