import { Button, Separator, Text } from "@huzstudio/suna-ui";
import { Control } from "./control";

export default function Page() {
  return (
    <>
      <Control />
      <Text as="p" size="heading-h1" id="rsc-text" style={{ overflowWrap: "anywhere" }}>
        RSC typography
      </Text>
      <Separator decorative={false} aria-label="RSC boundary" id="rsc-divider" />
      <aside>
        <Button>RSC static</Button>
      </aside>
    </>
  );
}
