import Banner from "./banner";
import LeaveForm from "./leave-form";
import Stats from "./stats";
import Info from "./info";

export default function Profile() {
  return (
    <>
      <div className="w-full">
        <Banner />
        <Info />
      </div>
      <div className="w-full px-8 flex gap-4">
        <LeaveForm />
        <Stats />
      </div>
    </>
  );
}
