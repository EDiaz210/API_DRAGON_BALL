import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Character } from "../src/domain/models/Character.model";
import { globalStyles, Colors } from "../presentation/styles/globalStyles";
import { Ionicons } from "@expo/vector-icons";

interface CharacterCardProps {
  character: Character;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({ character }) => {
  const router = useRouter();

  const handlePress = () => {
    router.push(`/character/${character.id}`);
  };

  return (
    <TouchableOpacity
      style={globalStyles.characterCard}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: character.image }}
        style={globalStyles.characterImage}
        contentFit="contain"
        transition={300}
      />

      <View style={globalStyles.characterInfo}>
        <Text style={globalStyles.characterName} numberOfLines={1}>
          {character.name}
        </Text>
        <Text style={globalStyles.characterRace}>
          {character.race} • {character.gender}
        </Text>
        <Text style={globalStyles.characterKi}>Ki: {character.ki}</Text>
        
        <View style={globalStyles.characterDetails}>
          <View style={globalStyles.characterDetail}>
            <Ionicons name="flash" size={16} color={Colors.secondary} />
            <Text style={globalStyles.characterDetailText}>
              Max Ki: {character.maxKi}
            </Text>
          </View>
          
          <View style={globalStyles.characterDetail}>
            <Ionicons name="people" size={16} color={Colors.secondary} />
            <Text style={globalStyles.characterDetailText}>
              {character.affiliation}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};