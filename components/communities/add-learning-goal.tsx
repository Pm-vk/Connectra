"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { client } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LockIcon } from "lucide-react";

export default function AddLearningGoal({
  selectedCommunityId,
  showLockIcon,
}: {
  selectedCommunityId: string;
  showLockIcon: boolean;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    setLoading(true);
    try {
      const res = await client.api.communities.goals.$post({
        json: {
          title,
          description,
          communityId: selectedCommunityId,
          tags: [],
        },
      });

      if (res.ok) {
        toast.success("Learning goal added!");
        setTitle("");
        setDescription("");
        queryClient.invalidateQueries({ queryKey: ["communityGoals", selectedCommunityId] });
      }
    } catch (error) {
      toast.error("Failed to add learning goal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mt-4 shadow-none border-dashed">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          {showLockIcon && <LockIcon className="size-4 text-muted-foreground" />}
          Add New Learning Goal
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="What do you want to learn?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading || showLockIcon}
          />
          <Textarea
            placeholder="Add some details (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading || showLockIcon}
          />
          <Button type="submit" disabled={loading || !title || showLockIcon} className="w-full">
            {loading ? "Adding..." : "Add Goal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
