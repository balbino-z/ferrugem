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

  it("usa o fundo de estúdio, mais escuro quando a peça é clara", () => {
    expect(backdropFor("#F5DDB2", "#4B2A1D")).toBe("#D6D1C9");
    expect(backdropFor("#A8241C", "#4B2A1D")).toBe("#E6E3DE");
  });
});

describe("ProductCard", () => {
  it("mostra nome, preço e avisa quando restam poucas peças", () => {
    render(<ProductCard product={base} />, { wrapper: MemoryRouter });
    expect(screen.getByRole("link")).toHaveAttribute("href", "/p/camisa-bigode-fino");
    expect(screen.getByText("R$ 189,90")).toBeInTheDocument();
    expect(screen.getByText("Últimas peças")).toBeInTheDocument();
  });

  it("marca a peça esgotada", () => {
    render(<ProductCard product={{ ...base, soldOut: true }} />, { wrapper: MemoryRouter });
    expect(screen.getByText("Esgotado")).toBeInTheDocument();
  });

  it("sem foto mostra o desenho; com foto mostra a foto e a da peça vestida", () => {
    const { container, rerender } = render(<ProductCard product={base} />, { wrapper: MemoryRouter });
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img", { name: "Ilustração da peça" })).toBeInTheDocument();

    rerender(<ProductCard product={base} photos={["/f/1.webp", "/f/2.webp", "/f/3.webp", "/f/4.webp"]} />);
    const imgs = container.querySelectorAll("img");
    expect(imgs).toHaveLength(2);
    expect(imgs[0]).toHaveAttribute("src", "/f/1.webp");
    expect(imgs[1]).toHaveAttribute("src", "/f/4.webp");
  });
});
