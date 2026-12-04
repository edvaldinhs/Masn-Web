import {
  BellRing,
  Bus,
  Captions,
  CircleHelp,
  FileText,
  GraduationCap,
  Hand,
  HeartPulse,
  Landmark,
  LayoutGrid,
  MapPin,
  MessageSquareText,
  MonitorSmartphone,
  ShoppingBag,
  Signpost,
  Ticket,
  TreePalm,
  TriangleAlert,
  Video,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '../types/api';

export const ALL_CATEGORIES_ICON: LucideIcon = LayoutGrid;

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  saude: HeartPulse,
  educacao: GraduationCap,
  transporte: Bus,
  comercio: ShoppingBag,
  turismo: TreePalm,
  servico_publico: Landmark,
  outro: MapPin,
};

const CRITERIA_ICONS: Record<string, LucideIcon> = {
  libras_interpreter: Hand,
  text_information: FileText,
  visual_alerts: BellRing,
  visual_signage: Signpost,
  captioned_videos: Captions,
  libras_videos: Video,
  written_attention: MessageSquareText,
  visual_queue: Ticket,
  visual_emergency: TriangleAlert,
  digital_accessibility: MonitorSmartphone,
};

export function getCriteriaIcon(key: string): LucideIcon {
  return CRITERIA_ICONS[key] ?? CircleHelp;
}
