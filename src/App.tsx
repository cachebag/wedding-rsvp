import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Schedule from "@/pages/Schedule";
import Registry from "@/pages/Registry";
import Faqs from "@/pages/Faqs";
import Gallery from "@/pages/Gallery";
import RsvpClosed from "@/pages/RsvpClosed";
import Dashboard from "@/pages/Dashboard";

const Photos = lazy(() => import("@/pages/Photos"));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="mi" element={<Home />} />
        <Route path="mx" element={<Home />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="registry" element={<Registry />} />
        <Route path="gallery" element={<Gallery />} />
        <Route
          path="photos"
          element={
            <Suspense fallback={null}>
              <Photos />
            </Suspense>
          }
        />
        <Route path="faqs" element={<Faqs />} />
        <Route path="rsvp" element={<RsvpClosed />} />
        <Route path="rsvp-mexico" element={<RsvpClosed />} />
        <Route path="dashboard" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}
