import React, { useState } from 'react';
import { Modal, StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import { colors } from '../../theme';

interface ImageViewerModalProps {
  visible: boolean;
  imageUrl: string | null;
  title?: string;
  onClose: () => void;
}

export const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
  visible,
  imageUrl,
  title,
  onClose,
}) => {
  if (!imageUrl) return null;

  const images = [{ url: imageUrl }];

  return (
    <Modal visible={visible} transparent={true} onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>{title || 'Croquis 2D'}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ImageViewer
          imageUrls={images}
          enableSwipeDown
          onCancel={onClose}
          backgroundColor="#000000"
          renderIndicator={() => <></>}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  title: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  closeBtn: {
    padding: 6,
    marginLeft: 10,
  },
  closeText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
  },
});
