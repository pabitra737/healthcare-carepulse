import HomeLanding from "../components/home/HomeLanding";
import { PasskeyModal } from "@/components/PasskeyModal";

const Home = async ({ searchParams }: SearchParamProps) => {
  const params = await searchParams;
  const isAdmin = params?.admin === "true";

  return (
    <>
      {isAdmin && <PasskeyModal />}
      <HomeLanding />
    </>
  );
};

export default Home;
