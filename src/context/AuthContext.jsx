import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS, ROLES } from '../data/mockData';

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  CURRENT_USER: 'sv_current_user',
  REGISTERED_USERS: 'sv_registered_users',
  REMEMBERED_IDENTIFIER: 'sv_remembered_identifier',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function getDefaultRouteForRole(role) {
  switch (role) {
    case ROLES.VERIFICATION_OFFICER:
      return '/officer/scrutiny';
    case ROLES.AICTE_OFFICIAL:
      return '/official/dashboard';
    case ROLES.INSTITUTION_ADMIN:
    default:
      return '/institution/dashboard';
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => readStorage(STORAGE_KEYS.CURRENT_USER, null));
  const [registeredUsers, setRegisteredUsers] = useState(() =>
    readStorage(STORAGE_KEYS.REGISTERED_USERS, [])
  );
  const [rememberedIdentifier, setRememberedIdentifier] = useState(() =>
    readStorage(STORAGE_KEYS.REMEMBERED_IDENTIFIER, '')
  );

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      }
    } catch {
      // ignore storage failure
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(registeredUsers));
    } catch {
      // ignore storage failure
    }
  }, [registeredUsers]);

  const allUsers = [...DEMO_USERS, ...registeredUsers];

  const login = (identifier, password, rememberMe = false) => {
    const normalized = identifier.trim().toLowerCase();
    const matched = allUsers.find(
      (u) => u.email.toLowerCase() === normalized || u.username.toLowerCase() === normalized
    );

    if (!matched) {
      return {
        ok: false,
        message: 'No demo account matched that email or username. Try one of the demo credentials below.',
      };
    }

    if (matched.password !== password) {
      return {
        ok: false,
        message: 'Incorrect demo password. Check your password or use the preset demo credentials.',
      };
    }

    if (matched.accountStatus === 'Pending Approval (Demo)') {
      return {
        ok: false,
        pending: true,
        message:
          'Account registration is pending simulated approval. Switch to the AICTE Official demo role to approve this prototype registration, or sign in with a preset demo account.',
      };
    }

    if (matched.accountStatus === 'Rejected (Demo)') {
      return {
        ok: false,
        message: 'This demo registration was marked as rejected in the prototype review queue.',
      };
    }

    const safeUser = { ...matched };
    delete safeUser.password;
    setCurrentUser(safeUser);

    if (rememberMe) {
      setRememberedIdentifier(identifier.trim());
      localStorage.setItem(STORAGE_KEYS.REMEMBERED_IDENTIFIER, JSON.stringify(identifier.trim()));
    } else {
      setRememberedIdentifier('');
      localStorage.removeItem(STORAGE_KEYS.REMEMBERED_IDENTIFIER);
    }

    return {
      ok: true,
      user: safeUser,
      redirectTo: getDefaultRouteForRole(safeUser.role),
    };
  };

  const quickLoginByRole = (role) => {
    const preset = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
    const safeUser = { ...preset };
    delete safeUser.password;
    setCurrentUser(safeUser);
    return {
      ok: true,
      user: safeUser,
      redirectTo: getDefaultRouteForRole(safeUser.role),
    };
  };

  const isUsernameUnique = (username) => {
    const normalized = username.trim().toLowerCase();
    return !allUsers.some((u) => u.username.toLowerCase() === normalized);
  };

  const signup = (formData) => {
    if (!isUsernameUnique(formData.username)) {
      return {
        ok: false,
        message: 'This username is already taken in the local demo registry. Please choose another.',
      };
    }

    const newUser = {
      id: `user-reg-${Date.now()}`,
      fullName: formData.fullName.trim(),
      username: formData.username.trim(),
      email: formData.email.trim(),
      mobile: formData.mobile.trim(),
      institutionName: formData.institutionName.trim(),
      aicteId: formData.aicteId?.trim() || 'Pending Allocation (Demo)',
      institutionId: 'inst-1',
      role: formData.role,
      password: formData.password,
      accountStatus: 'Pending Approval (Demo)',
      designation: formData.role,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setRegisteredUsers((prev) => [newUser, ...prev]);
    return { ok: true, user: newUser };
  };

  const approveRegisteredUser = (userId) => {
    setRegisteredUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, accountStatus: 'Active (Demo)' } : u))
    );
  };

  const rejectRegisteredUser = (userId) => {
    setRegisteredUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, accountStatus: 'Rejected (Demo)' } : u))
    );
  };

  const updateCurrentUserProfile = (updates) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const resetAuthDemo = () => {
    setRegisteredUsers([]);
    localStorage.removeItem(STORAGE_KEYS.REGISTERED_USERS);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        registeredUsers,
        rememberedIdentifier,
        login,
        quickLoginByRole,
        signup,
        isUsernameUnique,
        approveRegisteredUser,
        rejectRegisteredUser,
        updateCurrentUserProfile,
        logout,
        resetAuthDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
