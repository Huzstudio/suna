"use client";
import { useState, useSyncExternalStore } from "react";
import {
  Accordion,
  AccordionItem,
  Alert,
  AlertDialog,
  Amount,
  AspectRatio,
  Avatar,
  AvatarGroup,
  Badge,
  BalanceDisplay,
  Banner,
  Box,
  Breadcrumb,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Calendar,
  Caption,
  Card,
  Checkbox,
  Code,
  CodeBlock,
  Combobox,
  Command,
  Container,
  ContextMenu,
  CopyButton,
  CurrencyInput,
  CurrencySelect,
  DataTable,
  DatePicker,
  DateRangePicker,
  DescriptionList,
  DescriptionListItem,
  Dialog,
  Drawer,
  DropdownMenu,
  Emphasis,
  EmptyState,
  ErrorState,
  Field,
  Fieldset,
  FileInput,
  FormDescription,
  FormMessage,
  Grid,
  Heading,
  HoverCard,
  IconButton,
  Inline,
  Input,
  InputGroup,
  Label,
  Link,
  List,
  ListItem,
  NavigationMenu,
  NumberInput,
  OTPInput,
  Pagination,
  PasswordInput,
  PaymentMethod,
  PaymentStatus,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  Result,
  ScrollArea,
  SearchInput,
  SegmentedControl,
  Select,
  Separator,
  Sidebar,
  Skeleton,
  Slider,
  Spacer,
  Spinner,
  Stack,
  Statistic,
  Stepper,
  Strong,
  Switch,
  Table,
  Tabs,
  Tag,
  Text,
  Textarea,
  Timeline,
  Toast,
  Toggle,
  Tooltip,
  TransactionId,
  TransactionStatus,
} from "@huzstudio/suna-ui";
import {
  CheckmarkCircleIcon,
  InformationCircleIcon,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  WarningIcon,
} from "@huzstudio/suna-icons";

export function ButtonExample() {
  return (
    <>
      <Button>Save changes</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="outline">Preview</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="destructive">Delete</Button>
    </>
  );
}

export function IconButtonExample() {
  return <IconButton aria-label="Settings" icon={<SettingsIcon />} />;
}

export function LinkExample() {
  return <Link href="/components">Browse components</Link>;
}

export function ButtonGroupExample() {
  return (
    <ButtonGroup aria-label="History" wrap>
      <ButtonGroupItem>Undo</ButtonGroupItem>
      <ButtonGroupItem>Redo</ButtonGroupItem>
    </ButtonGroup>
  );
}

export function ToggleExample() {
  return <Toggle>Bold</Toggle>;
}

export function InputExample() {
  return <Input aria-label="Contact email" type="email" placeholder="team@example.com" />;
}

export function TextareaExample() {
  return <Textarea rows={3} aria-label="Note" placeholder="Add a note…" />;
}

export function SelectExample() {
  return (
    <Select
      aria-label="View"
      options={[
        { label: "Monthly", value: "month" },
        { label: "Yearly", value: "year" },
      ]}
    />
  );
}

export function CheckboxExample() {
  return <Checkbox label="Email me a receipt" defaultChecked />;
}

export function RadioExample() {
  return (
    <>
      <Radio name="mode" value="light" label="Light" defaultChecked />
      <Radio name="mode" value="dark" label="Dark" />
    </>
  );
}

export function RadioGroupExample() {
  return (
    <RadioGroup
      name="frequency"
      legend="Frequency"
      defaultValue="daily"
      options={[
        { label: "Daily", value: "daily" },
        { label: "Weekly", value: "weekly" },
      ]}
    />
  );
}

export function SwitchExample() {
  return <Switch label="Notifications" defaultChecked />;
}

export function SliderExample() {
  return <Slider aria-label="Volume" min={0} max={100} step={5} defaultValue={60} />;
}

export function NumberInputExample() {
  return <NumberInput aria-label="Seats" min={1} step={1} defaultValue={3} />;
}

export function PasswordInputExample() {
  return (
    <PasswordInput
      aria-label="Password"
      placeholder="Password"
      autoComplete="new-password"
      showPasswordLabel="Show password"
      hidePasswordLabel="Hide password"
    />
  );
}

export function SearchInputExample() {
  return (
    <SearchInput
      searchIcon={<SearchIcon />}
      aria-label="Search components"
      clearLabel="Clear search"
      defaultValue="Button"
    />
  );
}

export function OTPInputExample() {
  return <OTPInput length={6} aria-label="Verification code" />;
}

export function FileInputExample() {
  return <FileInput aria-label="Choose an image" accept="image/*" />;
}

export function LabelExample() {
  return (
    <>
      <Label htmlFor="company">Company</Label>
      <Input id="company" />
    </>
  );
}

export function FieldExample() {
  return (
    <Field label="Display name" description="Visible to your team">
      <Input />
    </Field>
  );
}

export function FormMessageExample() {
  return <FormMessage intent="error">Enter a valid email address.</FormMessage>;
}

export function FormDescriptionExample() {
  return <FormDescription>Use your work email address.</FormDescription>;
}

export function InputGroupExample() {
  return (
    <InputGroup startAdornment="https://">
      <Input aria-label="Domain" placeholder="example.com" />
    </InputGroup>
  );
}

export function FieldsetExample() {
  return (
    <Fieldset legend="Delivery channels">
      <Checkbox label="Email" />
      <Checkbox label="SMS" />
    </Fieldset>
  );
}

export function CardExample() {
  return <Card header="Team plan">Five seats included</Card>;
}

export function BadgeExample() {
  return (
    <>
      <Badge>Draft</Badge>
      <Badge intent="success">Active</Badge>
      <Badge intent="warning">Pending</Badge>
    </>
  );
}

export function AvatarExample() {
  return (
    <>
      <Avatar alt="Ada Lee" initials="AL" />
      <Avatar alt="Jo Park" initials="JP" shape="square" />
    </>
  );
}

export function TableExample() {
  return (
    <Table scrollLabel="Plans">
      <caption>Plans</caption>
      <thead>
        <tr>
          <th scope="col">Plan</th>
          <th scope="col">Seats</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Team</td>
          <td>5</td>
        </tr>
      </tbody>
    </Table>
  );
}

export function StatisticExample() {
  return <Statistic label="New customers" value="248" description="Last 30 days" />;
}

export function AvatarGroupExample() {
  return (
    <AvatarGroup
      label="Members"
      items={[
        { id: "ada", alt: "Ada Lee", initials: "AL" },
        { id: "jo", alt: "Jo Park", initials: "JP" },
      ]}
    />
  );
}

export function DescriptionListExample() {
  return (
    <DescriptionList>
      <DescriptionListItem term="Plan">Team</DescriptionListItem>
      <DescriptionListItem term="Seats">5</DescriptionListItem>
    </DescriptionList>
  );
}

export function ListExample() {
  return (
    <List>
      <ListItem>Overview</ListItem>
      <ListItem>Activity</ListItem>
    </List>
  );
}

export function TagExample() {
  return (
    <>
      <Tag>Design</Tag>
      <Tag>Engineering</Tag>
    </>
  );
}

export function TimelineExample() {
  return (
    <Timeline
      label="History"
      items={[
        { id: "a", title: "Draft created", status: "success" },
        { id: "b", title: "Review requested", status: "current" },
      ]}
    />
  );
}

export function CodeBlockExample() {
  return <CodeBlock code={'const theme = "dark"'} filename="theme.ts" language="ts" />;
}

export function CopyButtonExample() {
  return (
    <CopyButton
      value="Suna"
      label="Copy name"
      copiedMessage="Name copied"
      failureMessage="Copy failed"
      showStatus
    />
  );
}

export function AlertExample() {
  return (
    <Alert leadingIcon={<InformationCircleIcon />} title="Review required">
      Check the details before continuing.
    </Alert>
  );
}

export function ToastExample() {
  return <Toast title="Saved">Your preferences have been updated.</Toast>;
}

export function ProgressExample() {
  return <Progress label="Uploading" value={65} max={100} />;
}

export function SpinnerExample() {
  return <Spinner label="Loading reports" />;
}

export function SkeletonExample() {
  return <Skeleton variant="text" />;
}

export function EmptyStateExample() {
  return <EmptyState title="No reports yet" description="Create a report to see it here." />;
}

export function ErrorStateExample() {
  return (
    <ErrorState
      icon={<WarningIcon />}
      title="Reports unavailable"
      description="Check your connection and try again."
    />
  );
}

export function BannerExample() {
  return (
    <Banner leadingIcon={<InformationCircleIcon />}>
      Scheduled maintenance starts at 21:00 UTC.
    </Banner>
  );
}

export function ResultExample() {
  return (
    <Result
      icon={<CheckmarkCircleIcon />}
      title="Invitation sent"
      summary="Your teammate can now join the workspace."
    />
  );
}

export function DialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Team settings" closeLabel="Close">
        Manage workspace preferences.
      </Dialog>
    </>
  );
}

export function AlertDialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Reset filters</Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Reset filters?"
        description="All selected filters will be cleared."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

export function DrawerExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>View details</Button>
      <Drawer open={open} onOpenChange={setOpen} title="Plan details" closeLabel="Close">
        Includes five seats.
      </Drawer>
    </>
  );
}

export function PopoverExample() {
  return (
    <Popover title="Billing cycle" trigger={<Button>View cycle</Button>}>
      Renews on the first day of each month.
    </Popover>
  );
}

export function TooltipExample() {
  return (
    <Tooltip content="Add to favorites">
      <Button>Favorite</Button>
    </Tooltip>
  );
}

export function DropdownMenuExample() {
  const [choice, setChoice] = useState("Actions");
  return (
    <DropdownMenu
      label="Actions"
      trigger={choice}
      items={[
        { id: "Edit", label: "Edit" },
        { id: "Duplicate", label: "Duplicate" },
      ]}
      onSelect={setChoice}
    />
  );
}

export function ContextMenuExample() {
  const [choice, setChoice] = useState("Right-click here");
  return (
    <ContextMenu
      label="Document actions"
      trigger={choice}
      items={[
        { id: "Copy", label: "Copy" },
        { id: "Rename", label: "Rename" },
      ]}
      onSelect={setChoice}
    />
  );
}

export function HoverCardExample() {
  return (
    <HoverCard trigger={<Link href="/components">Suna UI</Link>}>
      Explore the React component catalog.
    </HoverCard>
  );
}

export function TabsExample() {
  return (
    <Tabs
      label="Workspace"
      tabs={[
        { value: "team", label: "Team", panel: "Five members" },
        { value: "projects", label: "Projects", panel: "Two projects" },
      ]}
    />
  );
}

export function BreadcrumbExample() {
  return (
    <Breadcrumb
      label="Location"
      items={[{ label: "Components", href: "/components" }, { label: "Breadcrumb" }]}
    />
  );
}

export function PaginationExample() {
  const page = useSyncExternalStore(
    (notify) => {
      window.addEventListener("popstate", notify);
      return () => window.removeEventListener("popstate", notify);
    },
    () => {
      const n = Number(new URLSearchParams(window.location.search).get("page"));
      return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 1;
    },
    () => 1,
  );
  return (
    <Pagination
      label="Pages"
      currentPage={page}
      pageCount={5}
      getPageHref={(n) => "?page=" + n}
      getPageLabel={(n) => "Page " + n}
      previousLabel="Previous"
      nextLabel="Next"
    />
  );
}

export function SidebarExample() {
  return (
    <Sidebar
      label="Docs"
      groups={[
        {
          id: "docs",
          items: [
            { id: "home", label: "Overview", href: "/", icon: <StarIcon /> },
            { id: "ui", label: "Components", href: "/components", icon: <SettingsIcon /> },
          ],
        },
      ]}
    />
  );
}

export function NavigationMenuExample() {
  return (
    <NavigationMenu
      label="Documentation"
      items={[
        { id: "start", label: "Overview", href: "/" },
        { id: "kit", label: "Components", href: "/components" },
      ]}
    />
  );
}

export function StepperExample() {
  return (
    <Stepper
      steps={[
        { id: "a", title: "Details" },
        { id: "b", title: "Review" },
      ]}
      currentStepId="b"
      statusLabels={{ completed: "Completed", current: "Current", upcoming: "Upcoming" }}
    />
  );
}

export function SegmentedControlExample() {
  return (
    <SegmentedControl
      name="period"
      legend="Period"
      defaultValue="week"
      options={[
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  );
}

export function BoxExample() {
  return (
    <Box padding="md" surface="default">
      Content surface
    </Box>
  );
}

export function ContainerExample() {
  return (
    <Container>
      <Card>Page content</Card>
    </Container>
  );
}

export function StackExample() {
  return (
    <Stack gap="sm">
      <Badge>Draft</Badge>
      <Text>Team report</Text>
    </Stack>
  );
}

export function InlineExample() {
  return (
    <Inline gap="sm" wrap>
      <Tag>Design</Tag>
      <Tag>Product</Tag>
    </Inline>
  );
}

export function GridExample() {
  return (
    <Grid columns={2} gap="sm">
      <Card>First</Card>
      <Card>Second</Card>
    </Grid>
  );
}

export function SeparatorExample() {
  return (
    <Stack gap="sm">
      <Text>Account</Text>
      <Separator />
      <Text>Preferences</Text>
    </Stack>
  );
}

export function ScrollAreaExample() {
  return (
    <ScrollArea aria-label="Activity" style={{ maxHeight: 100 }}>
      <Stack gap="md">
        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => (
          <Text key={day}>{day}</Text>
        ))}
      </Stack>
    </ScrollArea>
  );
}

export function AspectRatioExample() {
  return (
    <AspectRatio ratio={16 / 9}>
      <Card>16 × 9</Card>
    </AspectRatio>
  );
}

export function SpacerExample() {
  return (
    <Inline>
      <Text>Team</Text>
      <Spacer axis="inline" />
      <Badge>Active</Badge>
    </Inline>
  );
}

export function TextExample() {
  return (
    <Stack gap="sm">
      <Text size="sm">Small text</Text>
      <Text>Body text</Text>
      <Text size="lg">Large text</Text>
    </Stack>
  );
}

export function HeadingExample() {
  return <Heading as="h3">Workspace settings</Heading>;
}

export function CaptionExample() {
  return <Caption>Updated five minutes ago</Caption>;
}

export function CodeExample() {
  return <Code>@huzstudio/suna-ui</Code>;
}

export function StrongExample() {
  return <Strong>Changes are permanent.</Strong>;
}

export function EmphasisExample() {
  return <Emphasis>Only workspace owners can edit this.</Emphasis>;
}

export function AccordionExample() {
  return (
    <Accordion headingLevel={3}>
      <AccordionItem value="plan" label="What is included?">
        Five seats and shared reports.
      </AccordionItem>
      <AccordionItem value="billing" label="When am I billed?">
        On the first of each month.
      </AccordionItem>
    </Accordion>
  );
}

export function ComboboxExample() {
  return (
    <Combobox
      aria-label="City"
      placeholder="Find a city"
      options={[
        { value: "ist", label: "Istanbul" },
        { value: "lon", label: "London" },
        { value: "lis", label: "Lisbon" },
      ]}
    />
  );
}

export function CommandExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open commands</Button>
      <Command
        open={open}
        onOpenChange={setOpen}
        title="Commands"
        searchLabel="Search commands"
        items={[
          { label: "View components", value: "/components" },
          { label: "View foundations", value: "/foundations" },
        ]}
        onValueChange={(value) => window.location.assign(value)}
      />
    </>
  );
}

export function CalendarExample() {
  return <Calendar locale="en-GB" defaultMonth="2026-12" defaultValue="2026-12-24" />;
}

export function DatePickerExample() {
  return (
    <DatePicker
      locale="en-GB"
      label="Due date"
      openLabel="Choose date"
      invalidLabel="Invalid date"
      defaultValue="2026-12-24"
    />
  );
}

export function DateRangePickerExample() {
  return (
    <DateRangePicker
      locale="en-GB"
      startLabel="Start"
      endLabel="End"
      openLabel="Choose dates"
      incompleteLabel="Select both dates"
      invalidLabel="Invalid range"
    />
  );
}

export function DataTableExample() {
  return (
    <DataTable
      caption="Plans"
      scrollLabel="Available plans"
      data={[
        { name: "Team", seats: 5 },
        { name: "Studio", seats: 10 },
      ]}
      getRowId={(row) => row.name}
      columns={[
        { id: "name", header: "Plan", cell: (row) => row.name },
        { id: "seats", header: "Seats", cell: (row) => row.seats },
      ]}
    />
  );
}

export function AmountExample() {
  return <Amount amountMinor="129900" currency="TRY" exponent={2} locale="tr-TR" />;
}

export function PaymentStatusExample() {
  return (
    <>
      <PaymentStatus status="Authorized" />
      <PaymentStatus status="Captured" />
      <PaymentStatus status="Refunded" />
    </>
  );
}

export function TransactionStatusExample() {
  return (
    <>
      <TransactionStatus status="Pending" />
      <TransactionStatus status="Succeeded" />
      <TransactionStatus status="Unknown" />
    </>
  );
}

export function CurrencyInputExample() {
  return <CurrencyInput aria-label="Amount" currency="USD" defaultValue="24.50" />;
}

export function CurrencySelectExample() {
  return (
    <CurrencySelect
      aria-label="Currency"
      options={[
        { value: "TRY", label: "TRY" },
        { value: "EUR", label: "EUR" },
      ]}
    />
  );
}

export function PaymentMethodExample() {
  return <PaymentMethod brand="Visa" lastFour="4242" />;
}

export function TransactionIdExample() {
  return <TransactionId value="txn_demo_0042" />;
}

export function BalanceDisplayExample() {
  return (
    <BalanceDisplay
      label="Available balance"
      amountMinor="425000"
      currency="USD"
      exponent={2}
      locale="en-US"
    />
  );
}

export function ButtonSizesExample() {
  return (
    <>
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <Button key={size} size={size}>
          {size}
        </Button>
      ))}
    </>
  );
}

export function ButtonStatesExample() {
  return (
    <>
      <Button loading>Saving</Button>
      <Button disabled>Disabled</Button>
    </>
  );
}
