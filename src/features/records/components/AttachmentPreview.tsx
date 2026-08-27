import React, {memo, useCallback, useState} from 'react';
import {Image, Modal, Pressable, StyleSheet, View} from 'react-native';
import {Button, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {Attachment} from '../types';

const formatSize = (bytes: number): string =>
  bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`;

export interface AttachmentPreviewProps {
  readonly attachments: readonly Attachment[];
}

/**
 * Thumbnails for a record's files. PDFs get a generated placeholder rather than
 * a rendered first page: rasterising PDFs needs a native module, and the
 * thumbnail only has to identify the file. Images that fail to load fall back
 * to the same placeholder instead of showing a broken frame.
 */
export const AttachmentPreview = memo<AttachmentPreviewProps>(({attachments}) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState<Attachment | null>(null);
  const close = useCallback(() => setExpanded(null), []);

  if (attachments.length === 0) {
    return (
      <Text variant="caption" color="textSecondary">
        No attachments on this record.
      </Text>
    );
  }

  return (
    <>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md}}>
        {attachments.map(attachment => (
          <Thumbnail key={attachment.id} attachment={attachment} onOpen={setExpanded} />
        ))}
      </View>

      <Modal
        visible={expanded !== null}
        transparent
        animationType="fade"
        onRequestClose={close}
        accessibilityViewIsModal>
        <View style={styles.lightbox}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Close attachment preview"
            onPress={close}
          />
          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.lg,
              width: '86%',
            }}>
            <Text variant="subtitle" accessibilityRole="header">
              {expanded?.name}
            </Text>
            <Text variant="caption" color="textSecondary" style={{marginBottom: theme.spacing.md}}>
              {expanded ? `${expanded.kind.toUpperCase()} · ${formatSize(expanded.sizeBytes)}` : ''}
            </Text>

            {expanded?.kind === 'image' ? (
              <Image
                source={{uri: expanded.uri}}
                style={{width: '100%', height: 240, borderRadius: theme.radius.md}}
                resizeMode="contain"
                accessibilityLabel={expanded.name}
              />
            ) : (
              <View
                style={{
                  height: 240,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: theme.radius.md,
                  backgroundColor: theme.colors.surfaceMuted,
                }}>
                <Text variant="display" color="textSecondary">
                  PDF
                </Text>
                <Text variant="caption" color="textSecondary">
                  Opens in your PDF viewer
                </Text>
              </View>
            )}

            <Button label="Close" variant="ghost" onPress={close} style={{marginTop: theme.spacing.lg}} />
          </View>
        </View>
      </Modal>
    </>
  );
});

AttachmentPreview.displayName = 'AttachmentPreview';

const Thumbnail = memo(
  ({
    attachment,
    onOpen,
  }: {
    readonly attachment: Attachment;
    readonly onOpen: (attachment: Attachment) => void;
  }) => {
    const theme = useTheme();
    const [failed, setFailed] = useState(false);
    const handlePress = useCallback(() => onOpen(attachment), [attachment, onOpen]);
    const showImage = attachment.kind === 'image' && !failed;

    return (
      <Pressable
        testID={`attachment-${attachment.id}`}
        accessibilityRole="imagebutton"
        accessibilityLabel={`${attachment.kind} attachment, ${attachment.name}, ${formatSize(
          attachment.sizeBytes,
        )}`}
        onPress={handlePress}
        style={{
          width: 88,
          height: 88,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surfaceMuted,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}>
        {showImage ? (
          <Image
            source={{uri: attachment.thumbnailUri ?? attachment.uri}}
            style={{width: '100%', height: '100%'}}
            onError={() => setFailed(true)}
          />
        ) : (
          <>
            <Text variant="subtitle" color="textSecondary">
              {attachment.kind === 'pdf' ? 'PDF' : 'IMG'}
            </Text>
            <Text variant="label" color="textSecondary">
              {formatSize(attachment.sizeBytes)}
            </Text>
          </>
        )}
      </Pressable>
    );
  },
);

Thumbnail.displayName = 'Thumbnail';

const styles = StyleSheet.create({
  lightbox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
});
