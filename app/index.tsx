import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  RefreshControl,
} from "react-native";

type Pokemon = {
  name: string;
  url: string;
};

export default function App() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const fetchPokemons = async () => {
    try {
      setError(null);
      const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=50");
      if (!response.ok) throw new Error("Error al cargar datos");
      const data = await response.json();
      setPokemons(data.results);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPokemons();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPokemons();
  };

  const filteredPokemons = useMemo(() => {
    const query = search.toLowerCase();
    return pokemons.filter((p) => p.name.toLowerCase().includes(query));
  }, [search, pokemons]);

  const renderItem = ({ item }: { item: Pokemon }) => (
    <View style={styles.item}>
      <Text style={styles.name}>{item.name}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Cargando Pokemons...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error: {error}</Text>
        <Pressable onPress={fetchPokemons} style={styles.retryButton}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Buscar Pokémon..."
        value={search}
        onChangeText={setSearch}
      />
      {filteredPokemons.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ color: "#555" }}>No hay resultados</Text>
        </View>
      ) : (
        <FlatList
          data={filteredPokemons}
          keyExtractor={(item) => item.name}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f9f9f9" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  error: { color: "red", marginBottom: 8 },
  retryButton: { backgroundColor: "#007AFF", padding: 10, borderRadius: 8 },
  retryText: { color: "white", fontWeight: "bold" },
  search: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
    backgroundColor: "white",
  },
  item: { padding: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  name: { fontSize: 16, textTransform: "capitalize" },
});
