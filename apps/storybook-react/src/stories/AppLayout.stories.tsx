import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Activity,
  ExternalLink,
  FileCode,
  KeyRound,
  Layers,
  LayoutGrid,
  LogOut,
  RotateCcw,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AppLayout,
  AppLogo,
  AppRail,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  EnvChip,
  EnvSummary,
  EnvVersion,
  NavItem,
  PageHeader,
  RailItem,
  Sidebar,
  SidebarApp,
  SidebarBack,
  SidebarDivider,
  SidebarNav,
  SidebarToggle,
  StatusBadge,
} from '@frankframework/ui-react';
import { environments } from '@frankframework/ui-styles';
import { choose } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/App shell/App layout',
  component: AppLayout,
  argTypes: { environment: choose(environments, 'Shows the env stripe along the top.') },
  args: { environment: 'test' },
  parameters: { layout: 'fullscreen' },
  decorators: [inBox('h-[600px]')],
  render: (args) => (
    <AppLayout
      {...args}
      rail={
        <AppRail
          brand={
            <a href="#" aria-label="Home">
              <AppLogo product="frank" />
            </a>
          }
          bottom={
            <>
              <SidebarToggle />
              <RailItem label="Log out">
                <LogOut />
              </RailItem>
            </>
          }
        >
          <RailItem label="Applications" href="#" current>
            <LayoutGrid />
          </RailItem>
          <RailItem label="Monitoring" href="#">
            <Activity />
          </RailItem>
          <RailItem label="Settings" href="#">
            <Settings />
          </RailItem>
        </AppRail>
      }
      sidebar={
        <Sidebar>
          <SidebarBack href="#">Applications</SidebarBack>
          <SidebarApp name="Documenten2Archief" />
          <SidebarDivider />
          <SidebarNav label="Application">
            <NavItem href="#" current>
              <Layers />
              Environments
            </NavItem>
            <NavItem href="#">
              <KeyRound />
              Secret aliases
            </NavItem>
            <NavItem href="#">
              <ShieldCheck />
              Certificates
            </NavItem>
            <NavItem href="#">
              <SlidersHorizontal />
              Properties
            </NavItem>
            <NavItem href="#">
              <FileCode />
              Configurations
            </NavItem>
            <NavItem href="#">
              <Settings />
              Settings
            </NavItem>
          </SidebarNav>
        </Sidebar>
      }
    >
      <div className="flex flex-col gap-6 p-8">
        <PageHeader
          title="Test"
          breadcrumb={
            <Breadcrumb>
              <BreadcrumbItem href="#">Applications</BreadcrumbItem>
              <BreadcrumbItem href="#">Documenten2Archief</BreadcrumbItem>
              <BreadcrumbItem>Test</BreadcrumbItem>
            </Breadcrumb>
          }
          before={<EnvChip environment="test" size="md" />}
          after={<StatusBadge status="needs-attention" size="md" />}
          actions={
            <>
              <Button variant="secondary">
                <RotateCcw />
                Restart
              </Button>
              <Button variant="secondary">
                Console
                <ExternalLink />
              </Button>
            </>
          }
        />
        <EnvSummary className="rounded-lg border border-default bg-surface" environment="test" status="needs-attention">
          <EnvVersion label="Configuration">1.1.0</EnvVersion>
          <EnvVersion label="Framework">10.3</EnvVersion>
        </EnvSummary>
      </div>
    </AppLayout>
  ),
} satisfies Meta<typeof AppLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
