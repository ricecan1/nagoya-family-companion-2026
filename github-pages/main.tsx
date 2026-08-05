import ReactDOM from "react-dom/client";
import "leaflet/dist/leaflet.css";
import "../app/globals.css";
import TravelApp from "../app/TravelApp";
import { WeatherProvider } from "../app/WeatherPanel";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <WeatherProvider>
    <TravelApp />
  </WeatherProvider>,
);
