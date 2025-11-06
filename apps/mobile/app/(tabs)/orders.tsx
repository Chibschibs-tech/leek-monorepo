import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/v1";

type Order = {
  id: string;
  status: string;
  totalMAD: number;
};

export default function Orders() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/orders`);
        const json = await res.json();
        setItems(json.items || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F8FAFC", padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", color: "#0B1220", marginBottom: 8 }}>
        Mes commandes
      </Text>
      {loading ? (
        <ActivityIndicator />
      ) : items.length === 0 ? (
        <Text style={{ color: "#64748B" }}>Aucune commande pour le moment.</Text>
      ) : (
        items.map((o) => (
          <View
            key={o.id}
            style={{
              marginBottom: 12,
              padding: 12,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: "#E5E9F0",
              backgroundColor: "#FFFFFF",
            }}
          >
            <Text style={{ fontWeight: "600" }}>Commande #{o.id.substring(0, 6)}</Text>
            <Text style={{ color: "#64748B" }}>Statut: {o.status}</Text>
            <Text style={{ color: "#0B1220", marginTop: 4, fontWeight: "700" }}>
              Total: {(o.totalMAD / 100).toFixed(2)} MAD
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}
