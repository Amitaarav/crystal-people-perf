import { Suspense } from "react";
import { getStorageMode, listEmployees, listReviews } from "@/lib/db";
import { getSessionEmployee } from "@/lib/session";
import { CrystalPeopleApp } from "@/components/CrystalPeopleApp";
import { AppShellSkeleton } from "@/components/Skeletons";

async function AppLoader() {
  const [user, employees, storageMode] = await Promise.all([
    getSessionEmployee(),
    listEmployees(),
    Promise.resolve(getStorageMode()),
  ]);

  const initialReviews = user
    ? await listReviews(
        user.role === "manager" ? undefined : { employeeId: user.id }
      )
    : [];

  return (
    <CrystalPeopleApp
      initialUser={user}
      employees={employees}
      initialReviews={initialReviews}
      storageMode={storageMode}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <AppLoader />
    </Suspense>
  );
}
