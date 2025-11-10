import { Stack } from "expo-router";

export default function CharacterLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="[id]"
        options={{
          title: "Detalles del Personaje",
          headerBackTitle: "Atrás",
        }}
      />
    </Stack>
  );
}
