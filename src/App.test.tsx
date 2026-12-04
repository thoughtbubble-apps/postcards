import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import App from "./App";

// Mock react-leaflet since it uses ES modules
vi.mock("react-leaflet", () => ({
	MapContainer: ({ children }: { children: React.ReactNode }) => (
		<div data-testid="map-container">{children}</div>
	),
	TileLayer: () => <div data-testid="tile-layer" />,
	useMap: () => ({
		setView: vi.fn(),
	}),
}));

// Mock matchMedia for theme detection
Object.defineProperty(window, "matchMedia", {
	writable: true,
	value: vi.fn().mockImplementation((query: string) => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: vi.fn(),
		removeListener: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn(),
	})),
});

// Mock geolocation
const mockGeolocation = {
	getCurrentPosition: vi.fn(),
};
Object.defineProperty(globalThis, "navigator", {
	value: { geolocation: mockGeolocation },
	writable: true,
});

test("renders PostcardPop app", () => {
	const { getByTestId } = render(<App />);
	const appElement = getByTestId("home");
	expect(appElement).toBeInTheDocument();
});

test("Enter and Space flip the focused postcard", () => {
	localStorage.setItem("pc:seenTutorial", "true");
	render(<App />);
	const card = screen.getByRole("button", { name: "Click to flip postcard" });

	fireEvent.keyDown(card, { key: "Enter" });
	expect(screen.getByRole("textbox", { name: "Your message" })).toBeInTheDocument();
	fireEvent.keyDown(card, { key: "Enter", repeat: true });
	expect(screen.getByRole("textbox", { name: "Your message" })).toBeInTheDocument();

	fireEvent.keyDown(card, { key: " " });
	expect(screen.getByRole("textbox", { name: "Your message" })).toBeInTheDocument();
	fireEvent.keyUp(card, { key: " " });
	expect(screen.getByRole("textbox", { name: "Postcard image URL" })).toBeInTheDocument();
});

test("keyboard input in a postcard field does not flip the card", () => {
	localStorage.setItem("pc:seenTutorial", "true");
	render(<App />);
	const input = screen.getByRole("textbox", { name: "Postcard image URL" });

	fireEvent.keyDown(input, { key: "Enter" });
	fireEvent.keyDown(input, { key: " " });
	fireEvent.keyUp(input, { key: " " });
	expect(input).toBeInTheDocument();
	expect(screen.queryByRole("textbox", { name: "Your message" })).not.toBeInTheDocument();
});
