import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ART_TYPES, type Product } from "../lib/types";
import { backdropFor, GarmentArt } from "./GarmentArt";
import { ProductCard } from "./ProductCard";

const base: Product = {
  id: 1,
  slug: "camisa-bigode-fino",
  name: "Camisa Bigode Fino",
  description: "Tricoline creme",
  category: "camisas",
  priceCents: 18990,
  artType: "shirt",
  colorMain: "#F5DDB2",
  colorDetail: "#4B2A1D",
  active: true,
  soldOut: false,
  variants: [
    { id: 10, size: "P", stock: 2, available: true },
    { id: 11, size: "GG", stock: 0, available: false },
  ],
};

describe("GarmentArt", () => {
  it.each(ART_TYPES.map((a) => a.value))("desenha o tipo %s", (type) => {
    const { container } = render(<GarmentArt type={type} main="#A8241C" detail="#F5DDB2" title={type} />);
    expect(container.querySelector("svg path, svg rect")).not.toBeNull();
    expect(screen.getByRole("img", { name: type })).toBeInTheDocument();
  });

  it("escolhe um fundo que não repete as cores da peça", () => {
    const bg = backdropFor("#F5DDB2", "#4B2A1D");
    expect(["#F5DDB2", "#4B2A1D"]).not.toContain(bg);
  });
});

describe("ProductCard", () => {
  it("mostra nome, preço e só os tamanhos disponíveis", () => {
    render(<ProductCard product={base} />, { wrapper: MemoryRouter });
    expect(screen.getByRole("link")).toHaveAttribute("href", "/p/camisa-bigode-fino");
    expect(screen.getByText("R$ 189,90")).toBeInTheDocument();
    expect(screen.getByText("P")).toBeInTheDocument();
    expect(screen.queryByText(/GG/)).not.toBeInTheDocument();
  });

  it("marca a peça esgotada", () => {
    render(<ProductCard product={{ ...base, soldOut: true }} />, { wrapper: MemoryRouter });
    expect(screen.getByText("Esgotado")).toBeInTheDocument();
    expect(screen.getByText("Volta em breve")).toBeInTheDocument();
  });
});
