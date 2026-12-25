'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, AlertCircle, Search, Filter, BookOpen, GraduationCap } from 'lucide-react'
import type { SchoolCalendar } from '@/payload-types'
import { extractTextFromRichText } from '@/utilities/extractTextFromRichText'
import RichText from '@/components/RichText'

type Props = {
  calendarItems: SchoolCalendar[]
  academicYear: string
  viewType?: 'overview' | 'calendar' | 'timeline'
  filterByCalendarType?: string
  filterBySemester?: string
  showFilters?: boolean
  showSearch?: boolean
  highlightUpcoming?: boolean
  showPriority?: boolean
  itemsToShow?: number
}

export const AcademicCalendarClient: React.FC<Props> = ({
  calendarItems,
  academicYear,
  viewType = 'overview',
  filterByCalendarType,
  filterBySemester,
  showFilters = true,
  showSearch = true,
  highlightUpcoming = true,
  showPriority = true,
  itemsToShow: _itemsToShow = 20,
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCalendarType, setSelectedCalendarType] = useState<string>(
    filterByCalendarType || 'all',
  )
  const [selectedSemester, setSelectedSemester] = useState<string>(filterBySemester || 'all')

  // Filter calendar items based on search and filters
  const filteredItems = calendarItems.filter((item) => {
    const descriptionText = extractTextFromRichText(item.description)
    const matchesSearch =
      !searchTerm ||
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      descriptionText.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCalendarType =
      selectedCalendarType === 'all' || item.calendarType === selectedCalendarType
    const matchesSemester = selectedSemester === 'all' || item.semester === selectedSemester

    return matchesSearch && matchesCalendarType && matchesSemester
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ]
    return `${weekdays[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
  }

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)

    if (start.getTime() === end.getTime()) {
      return formatDate(startDate)
    }

    return `${formatDate(startDate)} - ${formatDate(endDate)}`
  }

  const getCalendarTypeColor = (calendarType: string) => {
    const colors = {
      academic: 'bg-blue-100 text-blue-800',
      administrative: 'bg-gray-100 text-gray-800',
      examination: 'bg-red-100 text-red-800',
      holiday: 'bg-green-100 text-green-800',
    }
    return colors[calendarType as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800 border-red-200',
      medium: 'bg-amber-100 text-amber-800 border-amber-200',
      low: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    }
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getCalendarTypeIcon = (calendarType: string) => {
    switch (calendarType) {
      case 'academic':
        return <BookOpen className="h-4 w-4" />
      case 'examination':
        return <GraduationCap className="h-4 w-4" />
      case 'administrative':
        return <AlertCircle className="h-4 w-4" />
      case 'holiday':
        return <Calendar className="h-4 w-4" />
      default:
        return <Calendar className="h-4 w-4" />
    }
  }

  const isUpcoming = (startDate: string) => {
    const now = new Date()
    const itemDate = new Date(startDate)
    const diffTime = itemDate.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays >= 0 && diffDays <= 30 // Upcoming within 30 days
  }

  return (
    <section className="w-full py-16 md:py-24">
      <div className="container">
        {/* Header */}
        <div className="mb-10 max-w-3xl">
          <p className="eyebrow">Plan your semester</p>
          <h2 className="section-heading mt-3">Academic Calendar {academicYear}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
            Important academic dates, examination schedules, and administrative deadlines for the
            academic year.
          </p>
        </div>

        {/* Search and Filters */}
        {(showSearch || showFilters) && (
          <div className="surface-card mb-10 space-y-4 p-4 md:p-5">
            <div className="flex flex-col md:flex-row gap-4">
              {showSearch && (
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search calendar items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              )}

              {showFilters && (
                <div className="grid gap-3 sm:grid-cols-2 md:flex">
                  <Select value={selectedCalendarType} onValueChange={setSelectedCalendarType}>
                    <SelectTrigger className="w-48">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="academic">Academic</SelectItem>
                      <SelectItem value="administrative">Administrative</SelectItem>
                      <SelectItem value="examination">Examination</SelectItem>
                      <SelectItem value="holiday">Holiday</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All Semesters" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Semesters</SelectItem>
                      <SelectItem value="first-semester">First Semester</SelectItem>
                      <SelectItem value="second-semester">Second Semester</SelectItem>
                      <SelectItem value="summer-session">Summer Session</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Calendar Items Display */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              Calendar update in progress
            </h3>
            <p className="text-muted-foreground">
              Confirmed dates will be published here as soon as they are available.
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-6 ${
              viewType === 'timeline' ? 'grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                className={`overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  highlightUpcoming && isUpcoming(item.startDate) ? 'ring-2 ring-primary/35' : ''
                }`}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {getCalendarTypeIcon(item.calendarType || '')}
                      {item.title}
                    </CardTitle>
                    <div className="flex flex-col gap-1">
                      <Badge className={getCalendarTypeColor(item.calendarType || '')}>
                        {item.calendarType}
                      </Badge>
                      {showPriority && item.priority && (
                        <Badge variant="outline" className={getPriorityColor(item.priority)}>
                          {item.priority}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDateRange(item.startDate, item.endDate)}</span>
                    </div>

                    {item.semester && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{item.semester}</span>
                      </div>
                    )}

                    {highlightUpcoming && isUpcoming(item.startDate) && (
                      <div className="flex items-center gap-2 text-primary">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">Upcoming</span>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent>
                  {item.description && (
                    <div className="mb-4 line-clamp-3 text-muted-foreground">
                      <RichText data={item.description} enableGutter={false} enableProse={false} />
                    </div>
                  )}

                  {item.affectedPrograms &&
                    Array.isArray(item.affectedPrograms) &&
                    item.affectedPrograms.length > 0 && (
                      <div className="mb-4">
                        <div className="mb-2 text-sm text-muted-foreground">Affected programs</div>
                        <div className="flex flex-wrap gap-1">
                          {item.affectedPrograms.slice(0, 3).map((program, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {typeof program === 'object' && program.title
                                ? program.title
                                : 'Program'}
                            </Badge>
                          ))}
                          {item.affectedPrograms.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{item.affectedPrograms.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
