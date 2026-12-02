import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";
import { Input } from "./input";
import { Label } from "./label";

const meta = {
  title: "UI/Card",
  component: Card,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

// A sample composition showing the base components together.
export const Example: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          New campaign <Badge variant="secondary">Draft</Badge>
        </CardTitle>
        <CardDescription>Give your campaign a name to get started.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Label htmlFor="campaign-name">Campaign name</Label>
        <Input id="campaign-name" placeholder="Spring launch" />
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost">Cancel</Button>
        <Button>Create</Button>
      </CardFooter>
    </Card>
  ),
};
