import { useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Underline,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Match what the API keeps: see cleanLessonHtml in the backend.
const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
];

type ToolProps = {
  label: string;
  isActive?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

const Tool = ({ label, isActive, disabled, onClick, children }: ToolProps) => (
  <Button
    type="button"
    variant="ghost"
    size="icon"
    className={cn("size-8", isActive && "bg-accent text-accent-foreground")}
    aria-label={label}
    aria-pressed={isActive}
    title={label}
    disabled={disabled}
    // Keeps the cursor in the text, so typing straight after a click isn't lost.
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
  >
    {children}
  </Button>
);

const LinkTool = ({ editor, isActive }: { editor: Editor; isActive: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState("");

  const apply = () => {
    const chain = editor.chain().focus().extendMarkRange("link");
    const value = url.trim();
    if (!value) {
      chain.unsetLink().run();
    } else {
      const href = /^(https?:|mailto:)/i.test(value) ? value : `https://${value}`;
      if (editor.state.selection.empty && !isActive) {
        // Nothing selected, so insert the address itself as the link text.
        chain
          .insertContent([
            {
              type: "text",
              text: value,
              marks: [{ type: "link", attrs: { href } }],
            },
            // Otherwise whatever is typed next becomes part of the link.
            { type: "text", text: " " },
          ])
          .run();
      } else {
        chain.setLink({ href }).run();
      }
    }
    setIsOpen(false);
  };

  return (
    <Popover
      open={isOpen}
      onOpenChange={(open) => {
        setUrl(editor.getAttributes("link").href ?? "");
        setIsOpen(open);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn("size-8", isActive && "bg-accent text-accent-foreground")}
          aria-label="Link"
          title="Link"
        >
          <LinkIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex gap-2"
        onCloseAutoFocus={(e) => {
          // Back to the text instead of the toolbar button.
          e.preventDefault();
          editor.commands.focus();
        }}
      >
        <Input
          aria-label="Link address"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              // Otherwise Enter would submit the lesson form.
              e.preventDefault();
              apply();
            }
          }}
        />
        <Button type="button" onClick={apply}>
          {url.trim() ? "Apply" : "Remove"}
        </Button>
      </PopoverContent>
    </Popover>
  );
};

const Toolbar = ({ editor }: { editor: Editor }) => {
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      h2: editor.isActive("heading", { level: 2 }),
      h3: editor.isActive("heading", { level: 3 }),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"),
      code: editor.isActive("codeBlock"),
      link: editor.isActive("link"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="flex flex-wrap gap-1 border-b p-1"
    >
      <Tool label="Heading" isActive={state.h2} onClick={() => run().toggleHeading({ level: 2 }).run()}>
        <Heading2 />
      </Tool>
      <Tool label="Subheading" isActive={state.h3} onClick={() => run().toggleHeading({ level: 3 }).run()}>
        <Heading3 />
      </Tool>
      <Tool label="Bold" isActive={state.bold} onClick={() => run().toggleBold().run()}>
        <Bold />
      </Tool>
      <Tool label="Italic" isActive={state.italic} onClick={() => run().toggleItalic().run()}>
        <Italic />
      </Tool>
      <Tool label="Underline" isActive={state.underline} onClick={() => run().toggleUnderline().run()}>
        <Underline />
      </Tool>
      <LinkTool editor={editor} isActive={state.link} />
      <Tool label="Bulleted list" isActive={state.bulletList} onClick={() => run().toggleBulletList().run()}>
        <List />
      </Tool>
      <Tool label="Numbered list" isActive={state.orderedList} onClick={() => run().toggleOrderedList().run()}>
        <ListOrdered />
      </Tool>
      <Tool label="Quote" isActive={state.quote} onClick={() => run().toggleBlockquote().run()}>
        <Quote />
      </Tool>
      <Tool label="Code" isActive={state.code} onClick={() => run().toggleCodeBlock().run()}>
        <Code />
      </Tool>
      <Tool label="Undo" disabled={!state.canUndo} onClick={() => run().undo().run()}>
        <Undo2 />
      </Tool>
      <Tool label="Redo" disabled={!state.canRedo} onClick={() => run().redo().run()}>
        <Redo2 />
      </Tool>
    </div>
  );
};

type RichTextEditorProps = {
  label: string;
  /** Starting HTML. Later changes to this prop are ignored. */
  value: string;
  onChange: (html: string) => void;
};

export const RichTextEditor = ({ label, value, onChange }: RichTextEditorProps) => {
  const editor = useEditor({
    extensions,
    content: value,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        class: "lesson-content min-h-60 p-4 outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  if (!editor) return null;

  return (
    <div className="rounded-md border focus-within:ring-2 focus-within:ring-ring">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
};
