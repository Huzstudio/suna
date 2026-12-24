"use client";
import {
  AspectRatio,
  Badge,
  Box,
  Card,
  Container,
  Grid,
  Inline,
  ScrollArea,
  Separator,
  Spacer,
  Stack,
  Tag,
  Text,
} from "@huzstudio/suna-ui";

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
