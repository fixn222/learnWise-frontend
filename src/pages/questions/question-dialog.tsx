import { useState, type ReactNode } from "react";
import { useCreate, useUpdate } from "@refinedev/core";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRefresh } from "@/hooks/use-refresh";
import type { Question, QuestionType } from "@/types/index.types";
import { QUESTION_TYPES } from "./question-types";

type QuestionFormProps = {
  question?: Question;
  /** Where new questions are created. */
  createPath: string;
  /** Course quizzes are marked automatically, so they can't have short answers. */
  autoMarkedOnly?: boolean;
  onDone: () => void;
};

const QuestionForm = ({
  question,
  createPath,
  autoMarkedOnly = false,
  onDone,
}: QuestionFormProps) => {
  const [type, setType] = useState<QuestionType>(question?.type ?? "multiple_choice");
  const [prompt, setPrompt] = useState(question?.prompt ?? "");
  const [points, setPoints] = useState(String(question?.points ?? 1));
  const [options, setOptions] = useState(
    question?.type === "multiple_choice" ? question.options : ["", ""]
  );
  const [correct, setCorrect] = useState(question?.correctOption ?? 0);
  const [sampleAnswer, setSampleAnswer] = useState(question?.sampleAnswer ?? "");
  const refresh = useRefresh();
  const { mutate: create, mutation: creating } = useCreate();
  const { mutate: update, mutation: updating } = useUpdate();

  const save = () => {
    const values = {
      type,
      prompt,
      points: Number(points),
      ...(type === "multiple_choice" ? { options } : {}),
      ...(type === "short_answer" ? { sampleAnswer } : { correctOption: correct }),
    };
    const done = {
      onSuccess: () => {
        refresh();
        onDone();
      },
    };
    if (question) {
      update(
        {
          resource: "questions",
          id: question.id,
          values,
          successNotification: { type: "success", message: "Question saved" },
        },
        done
      );
    } else {
      create(
        {
          resource: createPath,
          values,
          successNotification: { type: "success", message: "Question added" },
        },
        done
      );
    }
  };

  const shownOptions = type === "true_false" ? ["True", "False"] : options;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        // Dialogs are drawn elsewhere, but React still passes this on to a form around them.
        e.stopPropagation();
        save();
      }}
    >
      <div className="grid grid-cols-[1fr_6rem] gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={type}
            onValueChange={(value) => {
              setType(value as QuestionType);
              setCorrect(0);
            }}
          >
            <SelectTrigger id="type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(QUESTION_TYPES)
                .filter(([value]) => !autoMarkedOnly || value !== "short_answer")
                .map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="points">Points</Label>
          <Input
            id="points"
            type="number"
            min={1}
            max={100}
            required
            value={points}
            onChange={(e) => setPoints(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="prompt">Question</Label>
        <Textarea
          id="prompt"
          required
          maxLength={5000}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>

      {type === "short_answer" ? (
        <div className="space-y-2">
          <Label htmlFor="sample">Example of a good answer (optional)</Label>
          <Textarea
            id="sample"
            maxLength={5000}
            value={sampleAnswer}
            onChange={(e) => setSampleAnswer(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            You mark these yourself. Students see the example together with the
            correct answers.
          </p>
        </div>
      ) : (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">
            Options (select the correct one)
          </legend>
          <RadioGroup
            value={String(correct)}
            onValueChange={(value) => setCorrect(Number(value))}
          >
            {shownOptions.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <RadioGroupItem
                  value={String(index)}
                  id={`option-${index}`}
                  aria-label={`Option ${index + 1} is correct`}
                />
                {type === "true_false" ? (
                  <Label htmlFor={`option-${index}`}>{option}</Label>
                ) : (
                  <>
                    <Input
                      aria-label={`Option ${index + 1}`}
                      required
                      maxLength={500}
                      value={option}
                      onChange={(e) =>
                        setOptions(
                          options.map((old, i) => (i === index ? e.target.value : old))
                        )
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove option ${index + 1}`}
                      disabled={options.length <= 2}
                      onClick={() => {
                        setOptions(options.filter((_, i) => i !== index));
                        // Keep the same option marked as correct.
                        if (index < correct) setCorrect(correct - 1);
                        if (index === correct) setCorrect(0);
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </>
                )}
              </div>
            ))}
          </RadioGroup>
          {type === "multiple_choice" && options.length < 10 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOptions([...options, ""])}
            >
              <Plus /> Add option
            </Button>
          )}
        </fieldset>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={creating.isPending || updating.isPending}
      >
        Save question
      </Button>
    </form>
  );
};

type QuestionDialogProps = Omit<QuestionFormProps, "onDone"> & {
  trigger: ReactNode;
};

export const QuestionDialog = ({ trigger, ...props }: QuestionDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{props.question ? "Edit question" : "Add a question"}</DialogTitle>
          <DialogDescription>
            Multiple choice and true or false are marked automatically.
          </DialogDescription>
        </DialogHeader>
        <QuestionForm {...props} onDone={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};
