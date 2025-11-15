import {
  addDoc,
  collection,
  doc,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { app } from './auth.js';

const db = getFirestore(app);
const storage = getStorage(app);

const POSTS_COLLECTION = 'posts';
const STORIES_COLLECTION = 'stories';
const COMMENTS_COLLECTION = 'comments';
const TOKENS_COLLECTION = 'notificationTokens';

const mapSnapshot = (snapshot) =>
  snapshot.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() }));

export const fetchPosts = async () => {
  const postsQuery = query(collection(db, POSTS_COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(postsQuery);
  return mapSnapshot(snapshot).map((post) => ({
    ...post,
    createdAt: post.createdAt?.toDate ? post.createdAt.toDate() : post.createdAt,
  }));
};

export const subscribeToPosts = (callback) => {
  const postsQuery = query(collection(db, POSTS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(postsQuery, (snapshot) => {
    callback(
      mapSnapshot(snapshot).map((post) => ({
        ...post,
        createdAt: post.createdAt?.toDate ? post.createdAt.toDate() : post.createdAt,
      })),
    );
  });
};

export const createPost = async ({ title, content, author, media }) => {
  let mediaUrl = null;
  if (media) {
    mediaUrl = await uploadMedia(media, `posts/${Date.now()}-${media.name}`);
  }
  await addDoc(collection(db, POSTS_COLLECTION), {
    title,
    content,
    author,
    mediaUrl,
    createdAt: serverTimestamp(),
  });
};

export const fetchStories = async () => {
  const storiesQuery = query(collection(db, STORIES_COLLECTION), orderBy('publishedAt', 'desc'));
  const snapshot = await getDocs(storiesQuery);
  return mapSnapshot(snapshot).map((story) => ({
    ...story,
    publishedAt: story.publishedAt?.toDate ? story.publishedAt.toDate() : story.publishedAt,
  }));
};

export const createStory = async ({ title, description, media }) => {
  let mediaUrl = null;
  if (media) {
    mediaUrl = await uploadMedia(media, `stories/${Date.now()}-${media.name}`);
  }
  await addDoc(collection(db, STORIES_COLLECTION), {
    title,
    description,
    mediaUrl,
    publishedAt: serverTimestamp(),
  });
};

export const fetchComments = async (postId) => {
  const commentsQuery = query(
    collection(db, COMMENTS_COLLECTION),
    where('postId', '==', postId),
    orderBy('createdAt', 'asc'),
  );
  const snapshot = await getDocs(commentsQuery);
  return mapSnapshot(snapshot).map((comment) => ({
    ...comment,
    createdAt: comment.createdAt?.toDate ? comment.createdAt.toDate() : comment.createdAt,
  }));
};

export const addComment = async ({ postId, author, content }) => {
  await addDoc(collection(db, COMMENTS_COLLECTION), {
    postId,
    author,
    content,
    createdAt: serverTimestamp(),
  });
};

export const saveNotificationToken = async (uid, token, metadata = {}) => {
  if (!uid || !token) return;
  await setDoc(
    doc(collection(db, TOKENS_COLLECTION), token),
    {
      uid,
      token,
      lastUpdatedAt: serverTimestamp(),
      ...metadata,
    },
    { merge: true },
  );
};

const uploadMedia = async (file, destinationPath) => {
  const fileRef = ref(storage, destinationPath);
  let data = file;
  if (typeof File !== 'undefined' && file instanceof File) {
    data = file;
  } else if (file instanceof Blob) {
    if (typeof File !== 'undefined') {
      const filename = file.name ?? 'media';
      data = new File([file], filename, { type: file.type });
    } else {
      data = file;
    }
  }
  if (!data) {
    throw new Error('Aucun fichier fourni pour le téléversement.');
  }
  const snapshot = await uploadBytes(fileRef, data);
  return getDownloadURL(snapshot.ref);
};

export const uploadMediaFromBlob = async (blob, filename) => uploadMedia(blob, filename);
