import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import {
  LucideActivity,
  LucideExternalLink,
  LucideFileCode,
  LucideKeyRound,
  LucideLayers,
  LucideLayoutGrid,
  LucideLogOut,
  LucideRotateCcw,
  LucideSettings,
  LucideShieldCheck,
  LucideSlidersHorizontal,
} from '@lucide/angular';
import {
  FfAppLayout,
  FfAppLogo,
  FfAppRail,
  FfBreadcrumb,
  FfBreadcrumbItem,
  FfBreadcrumbLink,
  FfButton,
  FfEnvChip,
  FfEnvSummary,
  FfEnvVersion,
  FfNavItem,
  FfPageHeader,
  FfRailItem,
  FfSidebar,
  FfSidebarApp,
  FfSidebarBack,
  FfSidebarDivider,
  FfSidebarNav,
  FfSidebarToggle,
  FfStatusBadge,
} from '@frankframework/ui-angular';
import { environments } from '@frankframework/ui-styles';
import { choose } from '../../../storybook-shared/controls';

interface Args {
  environment: string;
}

const meta: Meta<Args> = {
  title: 'App shell/App layout',
  component: FfAppLayout,
  parameters: { layout: 'fullscreen' },
  decorators: [
    moduleMetadata({
      imports: [
        FfAppLogo,
        FfAppRail,
        FfBreadcrumb,
        FfBreadcrumbItem,
        FfBreadcrumbLink,
        FfButton,
        FfEnvChip,
        FfEnvSummary,
        FfEnvVersion,
        FfNavItem,
        FfPageHeader,
        FfRailItem,
        FfSidebar,
        FfSidebarApp,
        FfSidebarBack,
        FfSidebarDivider,
        FfSidebarNav,
        FfSidebarToggle,
        FfStatusBadge,
        LucideActivity,
        LucideExternalLink,
        LucideFileCode,
        LucideKeyRound,
        LucideLayers,
        LucideLayoutGrid,
        LucideLogOut,
        LucideRotateCcw,
        LucideSettings,
        LucideShieldCheck,
        LucideSlidersHorizontal,
      ],
    }),
  ],
  argTypes: { environment: choose(environments) },
  args: { environment: 'test' },
  render: (args) => ({
    props: args,
    template: `
      <div class="h-[600px]">
        <ff-app-layout [environment]="environment">
          <ff-app-rail>
            <a rail-brand href="#" aria-label="Home"><ff-app-logo product="frank" /></a>
            <a ff-rail-item label="Applications" href="#" current><svg lucideLayoutGrid></svg></a>
            <a ff-rail-item label="Monitoring" href="#"><svg lucideActivity></svg></a>
            <a ff-rail-item label="Settings" href="#"><svg lucideSettings></svg></a>
            <ff-sidebar-toggle rail-bottom />
            <button rail-bottom ff-rail-item label="Log out"><svg lucideLogOut></svg></button>
          </ff-app-rail>
          <ff-sidebar>
            <a ff-sidebar-back href="#">Applications</a>
            <ff-sidebar-app name="Documenten2Archief" />
            <hr ff-sidebar-divider />
            <nav ff-sidebar-nav label="Application">
              <a ff-nav-item href="#" current><svg lucideLayers></svg>Environments</a>
              <a ff-nav-item href="#"><svg lucideKeyRound></svg>Secret aliases</a>
              <a ff-nav-item href="#"><svg lucideShieldCheck></svg>Certificates</a>
              <a ff-nav-item href="#"><svg lucideSlidersHorizontal></svg>Properties</a>
              <a ff-nav-item href="#"><svg lucideFileCode></svg>Configurations</a>
              <a ff-nav-item href="#"><svg lucideSettings></svg>Settings</a>
            </nav>
          </ff-sidebar>
          <div class="flex flex-col gap-6 p-8">
            <ff-page-header title="Test">
              <nav ff-breadcrumb>
                <li ff-breadcrumb-item><a ff-breadcrumb-link href="#">Applications</a></li>
                <li ff-breadcrumb-item><a ff-breadcrumb-link href="#">Documenten2Archief</a></li>
                <li ff-breadcrumb-item current>Test</li>
              </nav>
              <ff-env-chip header-before environment="test" size="md" />
              <ff-status-badge header-after status="needs-attention" size="md" />
              <button header-actions ff-button variant="secondary"><svg lucideRotateCcw></svg>Restart</button>
              <button header-actions ff-button variant="secondary">Console<svg lucideExternalLink></svg></button>
            </ff-page-header>
            <div ff-env-summary class="rounded-lg border border-default bg-surface" environment="test" status="needs-attention">
              <div ff-env-version label="Configuration">1.1.0</div>
              <div ff-env-version label="Framework">10.3</div>
            </div>
          </div>
        </ff-app-layout>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
