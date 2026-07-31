import TravelApp from "./TravelApp";
import { WeatherProvider } from "./WeatherPanel";

export default function Home() {
  return <WeatherProvider><TravelApp /></WeatherProvider>;
}
