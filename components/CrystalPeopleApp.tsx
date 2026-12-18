"use client";

import React, { useState } from "react";
import type { Employee, Review, StorageMode } from "@/lib/types";
import { LoginView } from "@/components/LoginView";
import { ManagerDashboard } from "@/components/ManagerDashboard";
import { EmployeeDashboard } from "@/components/EmployeeDashboard";
import {
  EmployeeTimelineSkeleton,
  ManagerWorkspaceSkeleton,
} from "@/components/Skeletons";

interface CrystalPeopleAppProps {
  initialUser: Employee | null;
  employees: Employee[];
  initialReviews: Review[];
  storageMode: StorageMode;
}

export function CrystalPeopleApp({
  initialUser,
  employees,
  initialReviews,
  storageMode,
}: CrystalPeopleAppProps) {
  const [user, setUser] = useState<Employee | null>(initialUser);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  const handleLoginSuccess = async (loggedInUser: Employee) => {
    setUser(loggedInUser);
    setIsLoadingReviews(true);
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const data = (await res.json()) as { reviews?: Review[] };
        setReviews(data.reviews ?? []);
      }
    } catch {
      // Keep existing reviews on transient network failure
    } finally {
      setIsLoadingReviews(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
    setReviews([]);
  };

  if (!user) {
    return (
      <LoginView
        employees={employees}
        storageMode={storageMode}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (isLoadingReviews) {
    return user.role === "manager" ? (
      <ManagerWorkspaceSkeleton />
    ) : (
      <EmployeeTimelineSkeleton />
    );
  }

  if (user.role === "manager") {
    return (
      <ManagerDashboard
        manager={user}
        employees={employees}
        initialReviews={reviews}
        storageMode={storageMode}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <EmployeeDashboard
      employee={user}
      reviews={reviews}
      storageMode={storageMode}
      onSignOut={handleSignOut}
    />
  );
}
