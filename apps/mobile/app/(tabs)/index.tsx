import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/v1";

type Product = {
  id: string;
  title: string;
  priceMAD: number;
};

export default function Home() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/catalog`);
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
      <Text style={{ fontSize: 22, fontWeight: "700", color: "#0B1220", marginBottom: 8 }}>
        Bonjour 👋
      </Text>
      <Text style={{ color: "#64748B", marginBottom: 12 }}>
        Que souhaitez-vous commander aujourd’hui ?
      </Text>
      {loading ? (
        <ActivityIndicator />
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          {items.map((p) => (
            <View
              key={p.id}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 20,
                padding: 12,
                borderColor: "#E5E9F0",
                borderWidth: 1,
                width: "48%",
              }}
            >
              <Text style={{ fontWeight: "600" }}>{p.title}</Text>
              <Text style={{ color: "#64748B" }}>{(p.priceMAD / 100).toFixed(2)} MAD</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
