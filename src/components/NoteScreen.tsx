import { FlashList } from '@shopify/flash-list';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Modal, StyleSheet, Text, TouchableOpacity } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import AddNote, { NoteDraft } from './AddNote';
import { getAuth, signInAnonymously } from '@react-native-firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
} from '@react-native-firebase/firestore';

interface Note extends NoteDraft {
  id: string;
}



const ensureSignInAnonymous = async (): Promise<string> => {
  try {
    const auth = getAuth();
    const user = auth.currentUser;
    if (user?.uid) {
      return user.uid;
    }
    const anonymousUser = await signInAnonymously(auth);
    if (anonymousUser.user) {
      return anonymousUser.user.uid;
    }
    throw new Error('Failed to login firebase');
  } catch (error) {
    throw error;
  }
};

const NoteScreen = () => {
  const safeAreaInsets = useSafeAreaInsets();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  const signInRef = useRef(false);

  const handleSignIn = useCallback(async () => {
    if (signInRef.current) {
      return;
    }
    signInRef.current = true;
    try {
      const userId = await ensureSignInAnonymous();
      setUid(userId);
    } catch (error) {
    } finally {
      signInRef.current = false;
    }
  }, []);

  useEffect(() => {
    handleSignIn();
  }, [handleSignIn]);

  useEffect(() => {
    if (signInRef.current || !uid) return;

    const db = getFirestore();

    const unsubscribe = onSnapshot(
      collection(db, 'notes'),
      querySnapshot => {
        const notesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          title: doc.data().title,
          description: doc.data().description,
          color: doc.data().color,
        }));

        setNotes(notesData);
      },
      error => {
        console.error('Error fetching notes:', error);
      },
    );

    return () => unsubscribe();
  }, [uid]);

  const handleDeleteNote = async (id: string) => {
    if (signInRef.current || !uid) {
      return;
    }
    if (!id) {
      Alert.alert('Please enter choose note to delete');
      return;
    }

    try {
      const db = getFirestore();
      const noteDocRef = doc(db, 'notes', id);
      await deleteDoc(noteDocRef).then(() => {
        Alert.alert('Delete note successfullly');
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      Alert.alert('Failed to delete note', message);
    }
  };

  const NoteCard = ({ item }: { item: Note }) => {
  return (
    <TouchableOpacity onPress={() => handleDeleteNote(item.id)} style={[styles.card, { backgroundColor: item.color }]}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardDescription}>{item.description}</Text>
    </TouchableOpacity>
  );
};
  return (
    <SafeAreaView style={styles.container}>
      <FlashList
        data={notes}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <NoteCard item={item} />}
        numColumns={2}
        masonry
        contentContainerStyle={styles.listContent}
      />
      <TouchableOpacity
        onPress={() => setIsAdding(true)}
        style={[styles.fab, { bottom: Math.max(safeAreaInsets.bottom, 16) }]}
      >
        <Plus size={35} color={'#fff'} />
      </TouchableOpacity>

      <Modal
        visible={isAdding}
        animationType="slide"
        onRequestClose={() => setIsAdding(false)}
      >
        <AddNote onCancel={() => setIsAdding(false)} />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 100,
  },
  card: {
    minHeight: 100,
    margin: 10,
    gap: 5,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cardTitle: {
    textAlign: 'center',
    alignSelf: 'center',
    fontWeight: '600',
    fontSize: 17,
  },
  cardDescription: {
    textAlign: 'center',
    fontWeight: '400',
    color: 'rgba(0,0,0,0.55)',
    lineHeight: 18,
  },
  fab: {
    position: 'absolute',
    height: 60,
    width: 60,
    backgroundColor: 'rgb(245, 123, 123)',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },
});

export default NoteScreen;
