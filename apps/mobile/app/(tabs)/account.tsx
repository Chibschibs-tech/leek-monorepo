import React from "react";
import { View, Text } from "react-native";

export default function Account() {
  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC", padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", color: "#0B1220", marginBottom: 8 }}>
        Mon compte
      </Text>
      <Text style={{ color: "#64748B" }}>
        Espace client pour gérer profil, adresses et préférences (à compléter).
      </Text>
    </View>
  );
}
