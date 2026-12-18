import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TextInput, Pressable, useColorScheme, Platform, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useCRM } from '@/context/CRMContext';
import { useAuth } from '@/context/AuthContext';
import { Colors, Spacing, BottomTabInset, MaxContentWidth } from '@/constants/theme';
import LeadCard from '@/components/LeadCard';

export default function LeadsScreen() {
  const scheme = useColorScheme();
  const theme = Colors[scheme === 'light' ? 'light' : 'dark'];
  const insets = useSafeAreaInsets();
  
  const { leads, updateLead } = useCRM();
  const { currentUser, userRole } = useAuth();
  const isAdminOrOwner = userRole === 'Owner' || userRole === 'Admin';

  // Search and Filter status states
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'New' | 'Contacted' | 'Proposal' | 'Won' | 'Lost'>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');

  // Extract all distinct tags from leads
  const allTags = React.useMemo(() => {
    const set = new Set<string>();
    leads.forEach(l => {
      (l.tags || []).forEach(t => set.add(t));
    });
    return Array.from(set);
  }, [leads]);

  // Filter lists based on selected rules
  const filteredLeads = leads.filter(lead => {
    if (!isAdminOrOwner && lead.assignedTo && lead.assignedTo !== currentUser?.id) {
      return false;
    }
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lead.tags && lead.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
      
    const matchesFilter = activeFilter === 'All' || lead.status === activeFilter;
    const matchesTag = !selectedTag || (lead.tags && lead.tags.includes(selectedTag));
    
    return matchesSearch && matchesFilter && matchesTag;
  });

  const filters: ('All' | 'New' | 'Contacted' | 'Proposal' | 'Won' | 'Lost')[] = [
    'All', 'New', 'Contacted', 'Proposal', 'Won', 'Lost'
  ];

  // Helper to resolve status colors dynamically
  const getFilterColor = (status: string) => {
    switch (status) {
      case 'New': return theme.statusNew;
      case 'Contacted': return theme.statusContacted;
      case 'Proposal': return theme.statusProposal;
      case 'Won': return theme.statusWon;
      case 'Lost': return theme.statusLost;
      default: return theme.primary;
    }
  };

  const paddingBottomStyle = Platform.select({
    ios: insets.bottom + BottomTabInset + Spacing.three,
    android: insets.bottom + BottomTabInset + Spacing.three,
    default: Spacing.four,
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* Search and Filters Header is sticky on top */}
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 24), borderBottomColor: theme.border }]}>
        <View style={styles.headerRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[styles.headerLogoBadge, { backgroundColor: theme.primary + '18', borderColor: theme.primary + '40' }]}>
              <Image source={require('@/assets/images/tabIcons/leads.png')} style={[styles.headerLogoIcon, { tintColor: theme.primary }]} />
            </View>
            <View>
              <Text style={[styles.title, { color: theme.text }]}>Accounts Directory</Text>
              <Text style={[styles.subText, { color: theme.textSecondary }]}>
                Portfolio total: {leads.length} contacts ({filteredLeads.length} showing)
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => {
              console.log('[DEBUG] Navigating to /lead/add from Leads Directory');
              router.push({ pathname: '/lead/add' });
            }}
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: theme.primary },
              pressed && styles.buttonPressed
            ]}>
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
        </View>

        {/* Beautiful glowing Search Box */}
        <View style={[styles.searchWrapper, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <TextInput
            placeholder="Search name, company, email..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>

        {/* View Mode Toggle Row */}
        <View style={styles.viewModeRow}>
          <Pressable
            onPress={() => setViewMode('list')}
            style={[
              styles.toggleBtn,
              {
                backgroundColor: viewMode === 'list' ? theme.backgroundSelected : theme.backgroundElement,
                borderColor: theme.border,
              }
            ]}
          >
            <Text style={[styles.toggleBtnText, { color: viewMode === 'list' ? theme.text : theme.textSecondary }]}>
              📋 List View
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setViewMode('board')}
            style={[
              styles.toggleBtn,
              {
                backgroundColor: viewMode === 'board' ? theme.backgroundSelected : theme.backgroundElement,
                borderColor: theme.border,
              }
            ]}
          >
            <Text style={[styles.toggleBtnText, { color: viewMode === 'board' ? theme.text : theme.textSecondary }]}>
              📊 Kanban Board
            </Text>
          </Pressable>
        </View>

        {/* Scrolling Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}>
          {filters.map(filter => {
            const isSelected = activeFilter === filter;
            const chipColor = getFilterColor(filter);
            
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? chipColor + '20' : theme.backgroundElement,
                    borderColor: isSelected ? chipColor : theme.border,
                  }
                ]}>
                {isSelected && <View style={[styles.chipDot, { backgroundColor: chipColor }]} />}
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: isSelected ? chipColor : theme.textSecondary,
                      fontWeight: isSelected ? '800' : '600',
                    }
                  ]}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Scrolling Tag Filter Chips */}
        {allTags.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tagsFilterScroll}
            contentContainerStyle={styles.tagsFilterContent}>
            <Pressable
              onPress={() => setSelectedTag(null)}
              style={[
                styles.tagFilterChip,
                {
                  backgroundColor: !selectedTag ? theme.primary + '20' : theme.backgroundElement,
                  borderColor: !selectedTag ? theme.primary : theme.border,
                },
              ]}>
              <Text
                style={[
                  styles.tagFilterText,
                  { color: !selectedTag ? theme.primary : theme.textSecondary },
                ]}>
                # All Tags
              </Text>
            </Pressable>
            {allTags.map(tag => {
              const isSelected = selectedTag === tag;
              return (
                <Pressable
                  key={tag}
                  onPress={() => setSelectedTag(isSelected ? null : tag)}
                  style={[
                    styles.tagFilterChip,
                    {
                      backgroundColor: isSelected ? theme.primary + '20' : theme.backgroundElement,
                      borderColor: isSelected ? theme.primary : theme.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.tagFilterText,
                      { color: isSelected ? theme.primary : theme.textSecondary },
                    ]}>
                    #{tag}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Main leads directory content */}
      {viewMode === 'list' ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: paddingBottomStyle }
          ]}>
          <View style={styles.listWrapper}>
            {filteredLeads.length > 0 ? (
              filteredLeads.map(lead => (
                <LeadCard key={lead.id} lead={lead} />
              ))
            ) : (
              <View style={[styles.emptyCard, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>No contacts located</Text>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No entries match your search criteria. Try modifying your filters or add a new record.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          style={styles.boardScrollView}
          contentContainerStyle={styles.boardContent}
        >
          {['New', 'Contacted', 'Proposal', 'Won', 'Lost'].map((stage: any) => {
            const stageLeads = filteredLeads.filter(l => l.status === stage);
            const stageColor = getFilterColor(stage);
            const kanbanStages = ['New', 'Contacted', 'Proposal', 'Won', 'Lost'];
            
            return (
              <View key={stage} style={[styles.kanbanColumn, { borderColor: theme.border }]}>
                {/* Column Header */}
                <View style={[styles.columnHeader, { borderBottomColor: stageColor }]}>
                  <View style={styles.columnTitleRow}>
                    <View style={[styles.columnDot, { backgroundColor: stageColor }]} />
                    <Text style={[styles.columnTitle, { color: theme.text }]}>{stage}</Text>
                  </View>
                  <Text style={[styles.columnCount, { color: theme.textSecondary }]}>
                    {stageLeads.length} deals • ${stageLeads.reduce((sum, l) => sum + l.value, 0).toLocaleString()}
                  </Text>
                </View>

                {/* Column Leads Scroll */}
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.columnScrollView}
                  contentContainerStyle={styles.columnContent}
                >
                  {stageLeads.length > 0 ? (
                    stageLeads.map(lead => {
                      const stageIdx = kanbanStages.indexOf(lead.status);
                      return (
                        <View key={lead.id} style={styles.kanbanCardWrapper}>
                          <LeadCard lead={lead} />
                          {/* Fast Action Stage Shift Controls */}
                          <View style={[styles.kanbanCardActions, { borderTopColor: theme.border }]}>
                            {stageIdx > 0 && (
                              <Pressable
                                onPress={(e) => {
                                  e.stopPropagation();
                                  updateLead(lead.id, { status: kanbanStages[stageIdx - 1] as any });
                                }}
                                style={({ pressed }) => [styles.stageShiftBtn, pressed && { opacity: 0.7 }]}
                              >
                                <Text style={[styles.stageShiftText, { color: theme.textSecondary }]}>◀ Back</Text>
                              </Pressable>
                            )}
                            <View style={{ flex: 1 }} />
                            {stageIdx < kanbanStages.length - 1 && (
                              <Pressable
                                onPress={(e) => {
                                  e.stopPropagation();
                                  updateLead(lead.id, { status: kanbanStages[stageIdx + 1] as any });
                                }}
                                style={({ pressed }) => [styles.stageShiftBtn, pressed && { opacity: 0.7 }]}
                              >
                                <Text style={[styles.stageShiftText, { color: theme.primary }]}>Progress ▶</Text>
                              </Pressable>
                            )}
                          </View>
                        </View>
                      );
                    })
                  ) : (
                    <View style={styles.emptyColumnCard}>
                      <Text style={[styles.emptyColumnText, { color: theme.textSecondary }]}>
                        No deals in this stage
                      </Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            );
          })}
        </ScrollView>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stickyHeader: {
    paddingHorizontal: Spacing.three,
    paddingBottom: 10,
    borderBottomWidth: 1.5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  headerLogoBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogoIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subText: {
    fontSize: 12,
    marginTop: 2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00F2FE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    color: '#07090E',
    fontWeight: '800',
    fontSize: 20,
    lineHeight: 22,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.94 }],
  },
  searchWrapper: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    marginVertical: 8,
  },
  searchInput: {
    fontSize: 13,
    fontWeight: '600',
  },
  filtersScroll: {
    marginTop: 6,
    marginBottom: 4,
  },
  filtersContent: {
    paddingRight: 16,
    gap: 8,
    flexDirection: 'row',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  chipText: {
    fontSize: 11,
    textTransform: 'uppercase',
  },
  tagsFilterScroll: {
    marginTop: 4,
    marginBottom: 2,
  },
  tagsFilterContent: {
    paddingRight: 16,
    gap: 6,
    flexDirection: 'row',
  },
  tagFilterChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  tagFilterText: {
    fontSize: 10,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: 10,
  },
  listWrapper: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    borderStyle: 'dashed',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  viewModeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
    marginBottom: 4,
  },
  toggleBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1.2,
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  boardScrollView: {
    flex: 1,
    marginTop: 10,
  },
  boardContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: 24,
    gap: 16,
    flexDirection: 'row',
  },
  kanbanColumn: {
    width: 290,
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.015)',
    padding: 10,
    height: '100%',
    minHeight: 450,
  },
  columnHeader: {
    paddingBottom: 8,
    borderBottomWidth: 2,
    marginBottom: 10,
  },
  columnTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  columnDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  columnTitle: {
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  columnCount: {
    fontSize: 10.5,
    marginTop: 3,
    fontWeight: '600',
  },
  columnScrollView: {
    flex: 1,
  },
  columnContent: {
    gap: 10,
    paddingBottom: 20,
  },
  kanbanCardWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 8,
  },
  kanbanCardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderTopWidth: 1,
  },
  stageShiftBtn: {
    paddingVertical: 4,
  },
  stageShiftText: {
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  emptyColumnCard: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
  },
  emptyColumnText: {
    fontSize: 11,
    textAlign: 'center',
  },
});
