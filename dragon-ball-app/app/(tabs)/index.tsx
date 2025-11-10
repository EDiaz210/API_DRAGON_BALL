import React from "react";
import { FlatList, RefreshControl, Text, View, TextInput, TouchableOpacity } from "react-native";
import { CharacterCard } from "../../components/CharacterCard";
import { ErrorState } from "../../components/ErrorState";
import { LoadingState } from "../../components/LoadingState";
import { Character } from "../../src/domain/models/Character.model";
import { useCharacters } from "../../presentation/hooks/useCharacters";
import { globalStyles, Colors } from "../../presentation/styles/globalStyles";
import { Ionicons } from "@expo/vector-icons";
export default function CharactersScreen() {
  const { characters, loading, error, loadMore, refresh, handleSearch, searchQuery, clearSearch } = useCharacters();

  if (loading && characters.length === 0) {
    return <LoadingState message="Cargando personajes..." />;
  }

  if (error && characters.length === 0) {
    return <ErrorState message={error} />;
  }

  const renderCharacter = ({ item }: { item: Character }) => (
    <CharacterCard character={item} />
  );

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={globalStyles.footerLoader}>
        <Text>Cargando más personajes...</Text>
      </View>
    );
  };

  return (
    <View style={globalStyles.container}>
      <View style={globalStyles.searchContainer}>
        <TextInput 
          style={globalStyles.searchInput}
          placeholder="Buscar personajes..."
          placeholderTextColor={Colors.textSecondary}
          onChangeText={handleSearch}
          value={searchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={clearSearch} style={globalStyles.clearButton} accessibilityLabel="Limpiar búsqueda">
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>
      <FlatList
        data={characters}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCharacter}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
        contentContainerStyle={globalStyles.listContent}
      />
    </View>
  );
}