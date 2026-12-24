"use client";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Card,
  CodeBlock,
  CopyButton,
  DescriptionList,
  DescriptionListItem,
  List,
  ListItem,
  Statistic,
  Table,
  Tag,
  Timeline,
} from "@huzstudio/suna-ui";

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
