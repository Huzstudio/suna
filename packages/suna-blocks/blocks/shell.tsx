"use client";
import { useState } from "react";
import { Button, Select, Input, Checkbox, Progress } from "@huzstudio/suna-ui";
import { CubeIcon } from "@huzstudio/suna-icons";
import "./blocks.css";
const projects = ["Mobile app", "Website"];
export default function Shell() {
  const [project, choose] = useState(projects[0]);
  const [tasks, update] = useState(
    [
      ["Map the user flow", "Test the prototype"],
      ["Edit the copy", "Publish the page"],
    ].map((list) => list.map((text) => ({ text, done: false }))),
  );
  const index = projects.indexOf(project);
  const list = tasks[index];
  function save(next: typeof list) {
    update(tasks.map((items, i) => (i === index ? next : items)));
  }
  const [text, edit] = useState("");
  return (
    <section className="sb">
      <div className="sb-panel">
        <div className="sb-row">
          <h3 className="sb-line">
            <CubeIcon />
            Coast Studio
          </h3>
          <Select
            aria-label="Project"
            options={projects.map((label) => ({ value: label, label }))}
            value={project}
            onValueChange={(next) => {
              choose(next);
              edit("");
            }}
          />
        </div>
        <h2 className="sb-item">Tasks</h2>
        <Progress
          aria-label="Completed tasks"
          value={list.filter((t) => t.done).length}
          max={list.length}
        />
        {list.map((t, i) => (
          <Checkbox
            key={i}
            checked={t.done}
            label={t.text}
            onCheckedChange={(done) =>
              save(list.map((item, j) => (i === j ? { ...item, done } : item)))
            }
          />
        ))}
        <form
          className="sb-line"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) {
              save([...list, { text: text.trim(), done: false }]);
              edit("");
            }
          }}
        >
          <Input
            aria-label="New task"
            placeholder="New task"
            value={text}
            maxLength={80}
            onChange={(e) => edit(e.target.value)}
          />
          <Button type="submit" disabled={!text.trim()}>
            Add
          </Button>
        </form>
      </div>
    </section>
  );
}
