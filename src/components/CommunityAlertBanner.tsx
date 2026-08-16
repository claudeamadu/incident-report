import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Announcement } from '@/types';
import { Megaphone, AlertCircle, Info, ChevronRight } from 'lucide-react-native';

interface CommunityAlertBannerProps {
  announcements: Announcement[];
  onPressAnnouncement?: (announcement: Announcement) => void;
}

export const CommunityAlertBanner: React.FC<CommunityAlertBannerProps> = ({
  announcements,
  onPressAnnouncement,
}) => {
  const latestUrgent = announcements.find((a) => a.category === 'URGENT') || announcements[0];

  if (!latestUrgent) return null;

  const isUrgent = latestUrgent.category === 'URGENT';

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.banner, isUrgent ? styles.bannerUrgent : styles.bannerNotice]}
      onPress={() => onPressAnnouncement && onPressAnnouncement(latestUrgent)}
    >
      <View style={styles.iconContainer}>
        {isUrgent ? <AlertCircle size={20} color="#f87171" /> : <Megaphone size={20} color="#38bdf8" />}
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {latestUrgent.title}
          </Text>
          <Text style={styles.time}>{latestUrgent.timestamp}</Text>
        </View>

        <Text style={styles.body} numberOfLines={1}>
          {latestUrgent.content}
        </Text>
      </View>

      <ChevronRight size={16} color={isUrgent ? '#fca5a5' : '#94a3b8'} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 8,
    gap: 10,
    borderWidth: 1,
  },
  bannerUrgent: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  bannerNotice: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  title: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  time: {
    color: '#94a3b8',
    fontSize: 10,
  },
  body: {
    color: '#cbd5e1',
    fontSize: 11,
  },
});
