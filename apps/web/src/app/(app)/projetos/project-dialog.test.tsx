import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Providers } from "@/components/providers";
import { getDemoState, setDemoState } from "@/lib/demo-store";
import { ProjectDialog } from "./project-dialog";

function setup() {
  const onSaved = vi.fn();
  render(
    <Providers>
      <ProjectDialog onClose={() => {}} onSaved={onSaved} />
    </Providers>,
  );
  return { onSaved, user: userEvent.setup() };
}

it("recusa nome curto e devolve o foco ao campo", async () => {
  const { onSaved, user } = setup();
  await user.type(screen.getByLabelText("Nome"), "  abc  ");
  await user.click(screen.getByRole("button", { name: "Salvar projeto" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Use pelo menos 5 caracteres.");
  expect(screen.getByLabelText("Nome")).toHaveFocus();
  expect(screen.getByLabelText("Nome")).toBeInvalid();
  expect(onSaved).not.toHaveBeenCalled();
});

it("salva o projeto com o próximo ID", async () => {
  const { onSaved, user } = setup();
  await user.type(screen.getByLabelText("Nome"), "Novo projeto");
  await user.click(screen.getByRole("button", { name: "Salvar projeto" }));
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(onSaved.mock.calls[0][0]).toEqual({ id: "PRJ-3", name: "Novo projeto", description: "" });
});

it("não indica sucesso quando a API falha e preserva o que foi digitado", async () => {
  setDemoState({ failApi: true });
  const { onSaved, user } = setup();
  await user.type(screen.getByLabelText("Nome"), "Novo projeto");
  await user.click(screen.getByRole("button", { name: "Salvar projeto" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("O projeto não foi salvo");
  expect(screen.getByLabelText("Nome")).toHaveValue("Novo projeto");
  expect(onSaved).not.toHaveBeenCalled();
  expect(getDemoState().projects).toHaveLength(2);
});
