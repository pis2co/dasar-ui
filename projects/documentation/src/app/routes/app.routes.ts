import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'introduction',
    pathMatch: 'full',
  },
  {
    path: 'introduction',
    loadComponent: () =>
      import('../pages/introduction/introduction.page').then((m) => m.IntroductionDocPage),
    title: 'Introduction | Dasar UI',
  },
  {
    path: 'installation',
    loadComponent: () =>
      import('../pages/installation/installation.page').then((m) => m.InstallationDocPage),
    title: 'Installation | Dasar UI',
  },
  {
    path: 'getting-started',
    loadComponent: () =>
      import('../pages/getting-started/getting-started.page').then((m) => m.GettingStartedDocPage),
    title: 'Getting Started | Dasar UI',
  },
  {
    path: 'changelog',
    loadComponent: () =>
      import('../pages/changelog/changelog.page').then((m) => m.ChangelogDocPage),
    title: 'Changelog | Dasar UI',
  },
  {
    path: 'theming',
    loadComponent: () => import('../pages/theming/theming.page').then((m) => m.ThemingDocPage),
    title: 'Theming | Dasar UI',
  },
  {
    path: 'theming/tokens',
    loadComponent: () =>
      import('../pages/theming/theming-tokens.page').then((m) => m.ThemingTokensDocPage),
    title: 'Theme Tokens | Dasar UI',
  },
  {
    path: 'theming/css-variables',
    loadComponent: () =>
      import('../pages/theming/theming-css-variables.page').then(
        (m) => m.ThemingCssVariablesDocPage,
      ),
    title: 'CSS Variables | Dasar UI',
  },
  {
    path: 'theming/component-config',
    loadComponent: () =>
      import('../pages/theming/theming-component-config.page').then(
        (m) => m.ThemingComponentConfigDocPage,
      ),
    title: 'Component Config | Dasar UI',
  },
  {
    path: 'components/button',
    loadComponent: () => import('../pages/button/button.page').then((m) => m.ButtonDocPage),
    title: 'Button Docs | Dasar UI',
  },
  {
    path: 'components/ripple',
    loadComponent: () => import('../pages/ripple/ripple.page').then((m) => m.RippleDocPage),
    title: 'Ripple Docs | Dasar UI',
  },
  {
    path: 'components/button-group',
    loadComponent: () =>
      import('../pages/button-group/button-group.page').then((m) => m.ButtonGroupDocPage),
    title: 'Button Group Docs | Dasar UI',
  },
  {
    path: 'components/icon',
    loadComponent: () => import('../pages/icon/icon.page').then((m) => m.IconDocPage),
    title: 'Icon Docs | Dasar UI',
  },
  {
    path: 'components/chip',
    loadComponent: () => import('../pages/chip/chip.page').then((m) => m.ChipDocPage),
    title: 'Chip Docs | Dasar UI',
  },
  {
    path: 'components/checkbox-group',
    loadComponent: () => import('../pages/checkbox-group/checkbox-group.page').then((m) => m.CheckboxGroupDocPage),
    title: 'Checkbox Group Docs | Dasar UI',
  },
  {
    path: 'components/radio-group',
    loadComponent: () => import('../pages/radio-group/radio-group.page').then((m) => m.RadioGroupDocPage),
    title: 'Radio Group Docs | Dasar UI',
  },
  {
    path: 'components/overlay',
    loadComponent: () => import('../pages/overlay/overlay.page').then((m) => m.OverlayDocPage),
    title: 'Overlay Docs | Dasar UI',
  },
  {
    path: 'components/theme-provider',
    loadComponent: () => import('../pages/theme-provider/theme-provider.page').then((m) => m.ThemeProviderDocPage),
    title: 'Theme Provider Docs | Dasar UI',
  },
  {
    path: 'components/divider',
    loadComponent: () => import('../pages/divider/divider.page').then((m) => m.DividerDocPage),
    title: 'Divider Docs | Dasar UI',
  },
  {
    path: 'components/placeholder',
    loadComponent: () =>
      import('../pages/placeholder/placeholder.page').then((m) => m.PlaceholderDocPage),
    title: 'Placeholder Docs | Dasar UI',
  },
  {
    path: 'components/ellipsis',
    loadComponent: () =>
      import('../pages/ellipsis/ellipsis.page').then((m) => m.EllipsisDocPage),
    title: 'Ellipsis Docs | Dasar UI',
  },
  {
    path: 'components/summary-card',
    loadComponent: () =>
      import('../pages/summary-card/summary-card.page').then((m) => m.SummaryCardDocPage),
    title: 'Summary Card Docs | Dasar UI',
  },
  {
    path: 'components/alert',
    loadComponent: () => import('../pages/alert/alert.page').then((m) => m.AlertDocPage),
    title: 'Alert Docs | Dasar UI',
  },
  {
    path: 'components/checkbox',
    loadComponent: () => import('../pages/checkbox/checkbox.page').then((m) => m.CheckboxDocPage),
    title: 'Checkbox Docs | Dasar UI',
  },
  {
    path: 'components/radio',
    loadComponent: () => import('../pages/radio/radio.page').then((m) => m.RadioDocPage),
    title: 'Radio Docs | Dasar UI',
  },
  {
    path: 'components/breakpoint',
    loadComponent: () =>
      import('../pages/breakpoint/breakpoint.page').then((m) => m.BreakpointDocPage),
    title: 'Breakpoint Docs | Dasar UI',
  },
  {
    path: 'components/card',
    loadComponent: () => import('../pages/card/card.page').then((m) => m.CardDocPage),
    title: 'Card Docs | Dasar UI',
  },
  {
    path: 'components/modal',
    loadComponent: () => import('../pages/modal/modal.page').then((m) => m.ModalDocPage),
    title: 'Modal Docs | Dasar UI',
  },
  {
    path: 'components/drawer',
    loadComponent: () => import('../pages/drawer/drawer.page').then((m) => m.DrawerDocPage),
    title: 'Drawer Docs | Dasar UI',
  },
  {
    path: 'components/split',
    loadComponent: () => import('../pages/split/split.page').then((m) => m.SplitDocPage),
    title: 'Split Docs | Dasar UI',
  },
  {
    path: 'components/toast',
    loadComponent: () => import('../pages/toast/toast.page').then((m) => m.ToastDocPage),
    title: 'Toast Docs | Dasar UI',
  },
  {
    path: 'components/tree',
    loadComponent: () => import('../pages/tree/tree.page').then((m) => m.TreeDocPage),
    title: 'Tree Docs | Dasar UI',
  },
  {
    path: 'components/tabs',
    loadComponent: () => import('../pages/tabs/tabs.page').then((m) => m.TabsDocPage),
    title: 'Tabs Docs | Dasar UI',
  },
  {
    path: 'components/list',
    loadComponent: () => import('../pages/list/list.page').then((m) => m.ListDocPage),
    title: 'List Docs | Dasar UI',
  },
  {
    path: 'components/pagination',
    loadComponent: () =>
      import('../pages/pagination/pagination.page').then((m) => m.PaginationDocPage),
    title: 'Pagination Docs | Dasar UI',
  },
  {
    path: 'components/switch',
    loadComponent: () => import('../pages/switch/switch.page').then((m) => m.SwitchDocPage),
    title: 'Switch Docs | Dasar UI',
  },
  {
    path: 'components/skeleton',
    loadComponent: () => import('../pages/skeleton/skeleton.page').then((m) => m.SkeletonDocPage),
    title: 'Skeleton Docs | Dasar UI',
  },
  {
    path: 'components/calendar',
    loadComponent: () => import('../pages/calendar/calendar.page').then((m) => m.CalendarDocPage),
    title: 'Calendar Docs | Dasar UI',
  },
  {
    path: 'components/datepicker',
    loadComponent: () =>
      import('../pages/datepicker/datepicker.page').then((m) => m.DatepickerDocPage),
    title: 'Datepicker Docs | Dasar UI',
  },
  {
    path: 'components/table',
    loadComponent: () => import('../pages/table/table.page').then((m) => m.TableDocPage),
    title: 'Table Docs | Dasar UI',
  },
  {
    path: 'data/models',
    loadComponent: () => import('../pages/models/models.page').then((m) => m.ModelsDocPage),
    title: 'Models Docs | Dasar UI',
  },
  {
    path: 'components/select',
    loadComponent: () => import('../pages/select/select.page').then((m) => m.SelectDocPage),
    title: 'Select Docs | Dasar UI',
  },
  {
    path: 'components/input',
    loadComponent: () => import('../pages/input/input.page').then((m) => m.InputDocPage),
    title: 'Input Docs | Dasar UI',
  },
  {
    path: 'components/number-input',
    loadComponent: () =>
      import('../pages/number-input/number-input.page').then((m) => m.NumberInputDocPage),
    title: 'Number Input Docs | Dasar UI',
  },
  {
    path: 'components/textarea',
    loadComponent: () => import('../pages/textarea/textarea.page').then((m) => m.TextareaDocPage),
    title: 'Textarea Docs | Dasar UI',
  },
  {
    path: 'components/pin',
    loadComponent: () => import('../pages/pin/pin.page').then((m) => m.PinDocPage),
    title: 'Pin Docs | Dasar UI',
  },
  {
    path: 'components/slider',
    loadComponent: () => import('../pages/slider/slider.page').then((m) => m.SliderDocPage),
    title: 'Slider Docs | Dasar UI',
  },
  {
    path: 'components/toggle',
    loadComponent: () => import('../pages/toggle/toggle.page').then((m) => m.ToggleDocPage),
    title: 'Toggle Docs | Dasar UI',
  },
  {
    path: 'components/tooltip',
    loadComponent: () => import('../pages/tooltip/tooltip.page').then((m) => m.TooltipDocPage),
    title: 'Tooltip Docs | Dasar UI',
  },
  {
    path: 'components/menu',
    loadComponent: () => import('../pages/menu/menu.page').then((m) => m.MenuDocPage),
    title: 'Menu Docs | Dasar UI',
  },
];
