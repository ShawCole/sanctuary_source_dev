
// Auto-authored types aligned with schemas/ui-config-1.1.json
export type Role = 'seeker' | 'host' | 'admin' | 'retreat';

export type NavItem = {
  path: string;
  label: string;
  featureFlag?: string;
};

export type WidgetType = 'Card' | 'Grid' | 'Table' | 'Form' | 'Image' | 'Button' | 'Text' | 'Select' | 'Input' | 'Accordion';

export type Widget = {
  type: WidgetType;
  id?: string;
  binding?: string;
  props?: Record<string, unknown>;
};

export type Col = { span: number; widgets: Widget[]; };
export type Section = { row: Col[]; };
export type Layout = { columns: number; sections: Section[]; };

export type Screen = {
  id: string;
  path: string;
  purpose: string;
  layout: Layout;
  validations?: { when: string; message: string; }[];
  analytics?: string[];
  featureFlags?: string[];
};

export type FeatureFlag = { id: string; default: boolean; description?: string; };

export type AnalyticsEvent = { id: string; props?: string[] };

export type Analytics = {
  events: AnalyticsEvent[];
  attributionModel?: 'first_touch' | 'last_touch' | 'data_driven';
};

export type Copy = {
  languages: string[];
  strings: Record<string, Record<string, string>>;
};

export type UIConfig = {
  version: '1.1';
  meta: { appName: 'Sanctuary.Source'; role: Role; goals: string[] };
  navigation: NavItem[];
  screens: Screen[];
  featureFlags: FeatureFlag[];
  analytics: Analytics;
  copy: Copy;
};
